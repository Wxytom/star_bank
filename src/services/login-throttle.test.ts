import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import {
  reserveLoginAttempt,
  resetLoginThrottle,
  setThrottleCapacity,
  setThrottleClock,
  settleLoginAttempt,
  type Reservation,
  type Ticket,
} from "./login-throttle.js";

const MINUTE = 60 * 1000;
let now = 1_000_000;

function reserve(number: string): Ticket {
  const result: Reservation = reserveLoginAttempt(number);
  assert.equal(result.blocked, false);
  if (result.blocked) throw new Error("bloqueado");
  return result.ticket;
}

function fail(number: string): void {
  settleLoginAttempt(reserve(number), "failure");
}

function isBlocked(number: string): boolean {
  const result = reserveLoginAttempt(number);
  if (!result.blocked) settleLoginAttempt(result.ticket, "error");
  return result.blocked;
}

function retryAfter(number: string): number {
  const result = reserveLoginAttempt(number);
  assert.equal(result.blocked, true);
  return result.blocked ? result.retryAfterSeconds : -1;
}

/** Números de 8 dígitos diferentes. */
function num(n: number): string {
  return String(n).padStart(8, "0");
}

describe("login-throttle", () => {
  beforeEach(() => {
    now = 1_000_000;
    resetLoginThrottle();
    setThrottleClock(() => now);
    setThrottleCapacity();
  });

  afterEach(() => {
    setThrottleClock();
    setThrottleCapacity();
    resetLoginThrottle();
  });

  it("a 5ª falha trava o número; a 6ª é recusada; aos 15 minutos volta", () => {
    for (let i = 0; i < 5; i += 1) {
      fail("12345678");
      now += 1000;
    }
    assert.equal(isBlocked("12345678"), true);
    now = 1_000_000 + 15 * MINUTE - 1;
    assert.equal(isBlocked("12345678"), true);
    now = 1_000_000 + 15 * MINUTE;
    assert.equal(isBlocked("12345678"), false);
  });

  it("20 falhas de números diferentes travam o global; ao fim do minuto volta", () => {
    for (let i = 0; i < 20; i += 1) fail(num(i));
    assert.equal(isBlocked(num(100)), true);
    now += MINUTE - 1;
    assert.equal(isBlocked(num(100)), true);
    now += 1;
    assert.equal(isBlocked(num(100)), false);
  });

  it("retryAfterSeconds arredonda para cima e tem mínimo 1", () => {
    for (let i = 0; i < 5; i += 1) fail("12345678");
    now += 15 * MINUTE - 500;
    assert.equal(retryAfter("12345678"), 1);
    now = 1_000_000 + 1500;
    assert.equal(retryAfter("12345678"), 15 * 60 - 1);
  });

  it("usa o maior tempo quando o número e o global estão travados", () => {
    for (let i = 0; i < 5; i += 1) fail("12345678");
    for (let i = 0; i < 15; i += 1) fail(num(i + 1));
    assert.equal(retryAfter("12345678"), 15 * 60);
    // O global trava em 20 por 1 minuto, o número por 15: vale o maior.
    now += 30 * 1000;
    assert.equal(retryAfter("12345678"), 15 * 60 - 30);
    // Só o global travado: vale o tempo do global.
    assert.equal(retryAfter(num(500)), 30);
  });

  it("número existente e inexistente no mesmo estado recebem o mesmo resultado", () => {
    for (let i = 0; i < 5; i += 1) fail("11111111");
    for (let i = 0; i < 5; i += 1) fail("22222222");
    assert.deepEqual(reserveLoginAttempt("11111111"), reserveLoginAttempt("22222222"));
  });

  it("número fora do formato conta só no global", () => {
    for (let i = 0; i < 10; i += 1) fail("abc");
    assert.equal(isBlocked("12345678"), false);
    for (let i = 0; i < 10; i += 1) fail("123");
    assert.equal(isBlocked("12345678"), true);
  });

  it("sucesso apaga a entrada do número e não reduz falhas confirmadas do global", () => {
    for (let i = 0; i < 4; i += 1) fail("12345678");
    settleLoginAttempt(reserve("12345678"), "success");
    // A contagem do número recomeça: 5 falhas novas para travar.
    for (let i = 0; i < 4; i += 1) fail("12345678");
    assert.equal(isBlocked("12345678"), false);
    // Global: 8 falhas confirmadas; mais 12 de outros números o travam em 20.
    for (let i = 0; i < 11; i += 1) fail(num(i));
    assert.equal(isBlocked(num(300)), false);
    fail(num(301));
    assert.equal(isBlocked(num(302)), true);
  });

  it("erro desfaz a reserva nos dois lados", () => {
    for (let i = 0; i < 4; i += 1) fail("12345678");
    settleLoginAttempt(reserve("12345678"), "error");
    fail("12345678"); // 5ª falha confirmada
    assert.equal(isBlocked("12345678"), true);
    resetLoginThrottle();
    for (let i = 0; i < 19; i += 1) fail(num(i));
    settleLoginAttempt(reserve(num(50)), "error");
    assert.equal(isBlocked(num(51)), false);
  });

  it("reservas abertas contam como falhas: a 6ª simultânea é recusada", () => {
    const open = Array.from({ length: 5 }, () => reserve("12345678"));
    assert.equal(isBlocked("12345678"), true);
    for (const ticket of open) settleLoginAttempt(ticket, "error");
    assert.equal(isBlocked("12345678"), false);
  });

  it("uma entrada vencida some antes de uma inserção", () => {
    for (let i = 0; i < 4; i += 1) fail("12345678");
    now += 15 * MINUTE;
    for (let i = 0; i < 4; i += 1) fail("12345678");
    assert.equal(isBlocked("12345678"), false);
  });

  it("com capacidade reduzida, sai a entrada não travada mais antiga", () => {
    setThrottleCapacity(2);
    for (let i = 0; i < 5; i += 1) fail(num(1)); // travado
    fail(num(2));
    fail(num(3)); // tabela cheia: sai num(2), a não travada mais antiga
    assert.equal(isBlocked(num(1)), true);
    // num(2) perdeu a entrada: precisa de 5 falhas novas para travar.
    for (let i = 0; i < 4; i += 1) fail(num(2)); // 4 falhas e, ao entrar, sai num(3)
    assert.equal(isBlocked(num(2)), false);
  });

  it("com a tabela cheia só de travas, o número novo conta só no global e nenhuma trava sai", () => {
    setThrottleCapacity(2);
    for (let i = 0; i < 5; i += 1) fail(num(1));
    for (let i = 0; i < 5; i += 1) fail(num(2));
    fail(num(3));
    assert.equal(isBlocked(num(1)), true);
    assert.equal(isBlocked(num(2)), true);
    // num(3) não tem entrada: nunca trava por número, só conta no global.
    for (let i = 0; i < 4; i += 1) fail(num(3));
    assert.equal(isBlocked(num(3)), false);
  });

  it("liquidar um ticket sem entrada de número mexe só no global", () => {
    setThrottleCapacity(1);
    for (let i = 0; i < 5; i += 1) fail(num(1));
    const ticket = reserve(num(2)); // sem entrada, só global
    assert.equal(ticket.number, undefined);
    settleLoginAttempt(ticket, "error");
    assert.equal(isBlocked(num(1)), true);
    // O global voltou a 5: mais 14 falhas ainda não o travam (20 no total).
    for (let i = 0; i < 14; i += 1) fail(num(10 + i));
    assert.equal(isBlocked(num(99)), false);
    fail(num(98));
    assert.equal(isBlocked(num(97)), true);
  });

  it("liquidação repetida conta uma vez", () => {
    for (let i = 0; i < 3; i += 1) fail("12345678");
    const ticket = reserve("12345678"); // 4 reservas
    settleLoginAttempt(ticket, "error"); // 3
    settleLoginAttempt(ticket, "error"); // ignorada
    settleLoginAttempt(ticket, "error"); // ignorada
    fail("12345678"); // 4
    assert.equal(isBlocked("12345678"), false);
    fail("12345678"); // 5
    assert.equal(isBlocked("12345678"), true);
  });

  it("ticket antigo: sucesso apaga a entrada, falha nova abre outra janela, erro atrasado não mexe nela", () => {
    const ticketA = reserve("12345678"); // senha errada, ainda aberta
    const ticketB = reserve("12345678"); // senha certa, ainda aberta
    settleLoginAttempt(ticketB, "success"); // apaga a entrada
    fail("12345678"); // C: janela nova com 1 falha
    settleLoginAttempt(ticketA, "error"); // atrasado: não mexe na janela nova
    for (let i = 0; i < 3; i += 1) fail("12345678"); // total 4 na janela nova
    assert.equal(isBlocked("12345678"), false);
    fail("12345678"); // 5
    assert.equal(isBlocked("12345678"), true);
  });

  it("reserva aberta que atravessa o fim da janela por número não mexe na janela nova", () => {
    const old = reserve("12345678");
    now += 15 * MINUTE;
    fail("12345678"); // janela nova, 1 falha
    settleLoginAttempt(old, "error");
    for (let i = 0; i < 3; i += 1) fail("12345678"); // 4
    assert.equal(isBlocked("12345678"), false);
    fail("12345678"); // 5
    assert.equal(isBlocked("12345678"), true);
  });

  it("reserva aberta que atravessa o fim da janela global não mexe na janela nova", () => {
    const old = reserve(num(1));
    now += MINUTE;
    for (let i = 0; i < 19; i += 1) fail(num(10 + i)); // janela global nova, 19
    settleLoginAttempt(old, "error"); // não tira nada da janela nova
    assert.equal(isBlocked(num(200)), false);
    fail(num(201)); // 20
    assert.equal(isBlocked(num(202)), true);
  });
});
