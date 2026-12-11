import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import {
  SESSION_ID_PATTERN,
  createSession,
  deleteSession,
  resetSessionStore,
  revalidate,
  setSessionClock,
  setSessionIdGenerator,
  validateAndTouch,
} from "./session-service.js";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

let clock = 0;

describe("session-service", () => {
  beforeEach(() => {
    resetSessionStore();
    clock = 1_000_000;
    setSessionClock(() => clock);
  });

  afterEach(() => {
    setSessionClock();
    setSessionIdGenerator();
  });

  it("14 min 59 s sem uso ainda vale e 15 min não vale (FR4.4)", () => {
    const valid = createSession("conta-a");
    clock += 15 * MINUTE - 1000;
    assert.equal(validateAndTouch(valid), "conta-a");

    const expired = createSession("conta-b");
    clock += 15 * MINUTE;
    assert.equal(validateAndTouch(expired), undefined);
  });

  it("uso a cada 10 minutos deixa de valer ao chegar a 8 horas do login", () => {
    const id = createSession("conta-a");
    let elapsed = 0;
    while (elapsed + 10 * MINUTE < 8 * HOUR) {
      clock += 10 * MINUTE;
      elapsed += 10 * MINUTE;
      assert.equal(validateAndTouch(id), "conta-a");
    }
    clock += 8 * HOUR - elapsed;
    assert.equal(validateAndTouch(id), undefined);
  });

  it("um uso aos 10 minutos renova: vale aos 24 e expira aos 25 minutos", () => {
    const id = createSession("conta-a");
    clock += 10 * MINUTE;
    assert.equal(validateAndTouch(id), "conta-a");
    clock += 14 * MINUTE;
    assert.equal(revalidate(id), "conta-a");
    clock += 1 * MINUTE;
    assert.equal(revalidate(id), undefined);
  });

  it("uma sessão vencida é apagada e o identificador não volta a valer", () => {
    const id = createSession("conta-a");
    clock += 15 * MINUTE;
    assert.equal(validateAndTouch(id), undefined);
    clock -= 15 * MINUTE;
    assert.equal(validateAndTouch(id), undefined);
  });

  it("revalidate não muda lastUsedAt", () => {
    const id = createSession("conta-a");
    clock += 10 * MINUTE;
    assert.equal(revalidate(id), "conta-a");
    clock += 5 * MINUTE;
    // Se revalidate tivesse renovado, a sessão ainda valeria aqui.
    assert.equal(validateAndTouch(id), undefined);
  });

  it("o identificador tem 43 caracteres base64url e muda a cada sessão", () => {
    const first = createSession("conta-a");
    const second = createSession("conta-b");
    assert.match(first, SESSION_ID_PATTERN);
    assert.match(second, SESSION_ID_PATTERN);
    assert.notEqual(first, second);
  });

  it("aceita um gerador trocado nos testes", () => {
    setSessionIdGenerator(() => "x".repeat(43));
    assert.equal(createSession("conta-a"), "x".repeat(43));
  });

  it("só há uma sessão por conta: a nova apaga a anterior (FR4.6)", () => {
    const first = createSession("conta-a");
    const second = createSession("conta-a");
    assert.equal(validateAndTouch(first), undefined);
    assert.equal(validateAndTouch(second), "conta-a");
  });

  it("deleteSession faz o mesmo identificador dar sessão inexistente (FR4.3)", () => {
    const id = createSession("conta-a");
    deleteSession(id);
    assert.equal(validateAndTouch(id), undefined);
  });

  it("um identificador desconhecido não tem sessão", () => {
    assert.equal(validateAndTouch("a".repeat(43)), undefined);
  });

  it("criar uma sessão apaga as vencidas de outras contas", () => {
    const stale = createSession("conta-a");
    clock += 20 * MINUTE;
    createSession("conta-b");
    clock -= 20 * MINUTE;
    assert.equal(revalidate(stale), undefined);
  });
});
