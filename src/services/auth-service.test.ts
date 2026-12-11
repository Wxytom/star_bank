import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";
import { AGENCY, type Account } from "../models/account.js";
import { createAccount } from "./account-creation-service.js";
import {
  addAccount,
  drawFreeAccountNumber,
  getPasswordHash,
  resetAccountStore,
} from "./account-service.js";
import { login, setPasswordVerifier } from "./auth-service.js";
import { resetLoginThrottle, setThrottleClock } from "./login-throttle.js";
import {
  getDummyHash,
  hashPassword,
  initPasswordHasher,
  verifyPassword,
} from "./password-hasher.js";
import {
  resetSessionStore,
  revalidate,
  validateAndTouch,
} from "./session-service.js";

// Senhas antigas (14 letras ou números): o login não aplica regra de
// composição, então elas continuam entrando. A conta é gravada direto, fora
// do serviço de cadastro, com o hash da senha antiga.
const PASSWORD_A = "Teste123Senha4";
const PASSWORD_B = "Outra456Senha7";

interface Call {
  hash: string;
  password: string;
}

let calls: Call[] = [];

function spyVerifier(): void {
  calls = [];
  setPasswordVerifier(async (hash, password) => {
    calls.push({ hash, password });
    return verifyPassword(hash, password);
  });
}

interface Pending extends Call {
  resolve: (ok: boolean) => void;
  reject: (error: Error) => void;
}

let pending: Pending[] = [];

/** Verificador que só responde quando o teste manda. */
function controlledVerifier(): void {
  pending = [];
  setPasswordVerifier(
    (hash, password) =>
      new Promise<boolean>((resolve, reject) => {
        pending.push({ hash, password, resolve, reject });
      }),
  );
}

/** Conta gravada direto com o hash da senha dada (ou de um hash já pronto). */
async function legacyAccount(
  holderName: string,
  password: string,
  hash?: string,
): Promise<Account> {
  const account: Account = {
    id: randomUUID(),
    accountNumber: drawFreeAccountNumber(),
    agency: AGENCY,
    holderName,
    balanceCents: 0,
    openedOn: "2026-12-11",
    createdAt: new Date().toISOString(),
    status: "active",
    closedAt: null,
  };
  addAccount(account, hash ?? (await hashPassword(password)));
  return account;
}

async function failure(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    const { code, message } = error as { code?: string; message: string };
    return { code, message };
  }
  return undefined;
}

describe("auth-service", () => {
  before(async () => {
    await initPasswordHasher();
  });

  after(() => {
    setPasswordVerifier();
    setThrottleClock();
    resetLoginThrottle();
  });

  beforeEach(() => {
    resetAccountStore();
    resetSessionStore();
    resetLoginThrottle();
    setThrottleClock();
    spyVerifier();
  });

  afterEach(() => {
    setPasswordVerifier();
    resetLoginThrottle();
  });

  it("entra com número e senha certos e cria a sessão da conta (FR3.2)", async () => {
    const account = await legacyAccount("Ana", PASSWORD_A);
    const result = await login(account.accountNumber, PASSWORD_A);
    assert.equal(result.account.id, account.id);
    assert.equal(validateAndTouch(result.sessionId), account.id);
  });

  it("conta encerrada entra (FR3.4)", async () => {
    const account = await legacyAccount("Ana", PASSWORD_A);
    const { closeAccount } = await import("./account-closing-service.js");
    closeAccount(account.id);
    const result = await login(account.accountNumber, PASSWORD_A);
    assert.equal(result.account.status, "closed");
  });

  it("os três casos de falha chamam verify uma vez e dão a mesma resposta (FR3.3, NFR4)", async () => {
    const account = await legacyAccount("Ana", PASSWORD_A);
    const dummy = getDummyHash();
    const realHash = getPasswordHash(account.id);
    calls = [];

    const badFormat = await failure(login("123", "curta"));
    assert.equal(calls.length, 1);
    assert.equal(calls[0]?.hash, dummy);

    calls = [];
    const unknown = await failure(login("00000000", PASSWORD_A));
    assert.equal(calls.length, 1);
    assert.equal(calls[0]?.hash, dummy);

    calls = [];
    const wrong = await failure(login(account.accountNumber, PASSWORD_B));
    assert.equal(calls.length, 1);
    assert.equal(calls[0]?.hash, realHash);

    assert.equal(badFormat?.code, "INVALID_CREDENTIALS");
    assert.deepEqual(unknown, badFormat);
    assert.deepEqual(wrong, badFormat);
  });

  it("o primeiro e o segundo login inválidos fazem o mesmo trabalho", async () => {
    const first = await failure(login("00000000", PASSWORD_A));
    const countFirst = calls.length;
    calls = [];
    const second = await failure(login("00000000", PASSWORD_A));
    assert.equal(calls.length, countFirst);
    assert.equal(countFirst, 1);
    assert.deepEqual(second, first);
  });

  it("com o cookie de A, entrar em B apaga a sessão de A e B funciona (D2)", async () => {
    const accountA = await legacyAccount("Ana", PASSWORD_A);
    const accountB = await legacyAccount("Bruno", PASSWORD_B);
    const sessionA = (await login(accountA.accountNumber, PASSWORD_A))
      .sessionId;
    const sessionB = (await login(accountB.accountNumber, PASSWORD_B, sessionA))
      .sessionId;
    assert.equal(revalidate(sessionA), undefined);
    assert.equal(revalidate(sessionB), accountB.id);
  });

  it("entrar duas vezes em B invalida o primeiro identificador (FR4.6)", async () => {
    const accountB = await legacyAccount("Bruno", PASSWORD_B);
    const first = (await login(accountB.accountNumber, PASSWORD_B)).sessionId;
    const second = (await login(accountB.accountNumber, PASSWORD_B)).sessionId;
    assert.notEqual(first, second);
    assert.equal(revalidate(first), undefined);
    assert.equal(revalidate(second), accountB.id);
  });

  it("um login errado de B mantém a sessão de A (D2)", async () => {
    const accountA = await legacyAccount("Ana", PASSWORD_A);
    const accountB = await legacyAccount("Bruno", PASSWORD_B);
    const sessionA = (await login(accountA.accountNumber, PASSWORD_A))
      .sessionId;
    const refused = await failure(
      login(accountB.accountNumber, PASSWORD_A, sessionA),
    );
    assert.equal(refused?.code, "INVALID_CREDENTIALS");
    assert.equal(revalidate(sessionA), accountA.id);
  });

  describe("senha no login (FR2)", () => {
    it("conta com hash de senha antiga de 14 letras ou números entra com ela", async () => {
      const account = await legacyAccount("Ana", PASSWORD_A);
      const result = await login(account.accountNumber, PASSWORD_A);
      assert.equal(result.account.id, account.id);
    });

    it("senha curta e sem símbolo chega ao hash real e recebe 401 por estar errada", async () => {
      const account = await legacyAccount("Ana", PASSWORD_A);
      const realHash = getPasswordHash(account.id);
      calls = [];
      const refused = await failure(login(account.accountNumber, "curta123"));
      assert.equal(refused?.code, "INVALID_CREDENTIALS");
      assert.equal(calls.length, 1);
      assert.equal(calls[0]?.hash, realHash);
    });

    it("conta com hash de senha curta e sem símbolo entra com ela", async () => {
      const account = await legacyAccount("Ana", "abc");
      const result = await login(account.accountNumber, "abc");
      assert.equal(result.account.id, account.id);
    });

    it("senha em NFD entra numa conta cadastrada em NFC, e o contrário", async () => {
      const nfc = "caf\u00e9 do caixa!";
      const nfd = nfc.normalize("NFD");
      assert.notEqual(nfc, nfd);
      const first = await createAccount({
        holderName: "Ana",
        initialBalanceCents: 0,
        password: nfc,
        passwordConfirmation: nfc,
      });
      assert.equal(
        (await login(first.accountNumber, nfd)).account.id,
        first.id,
      );
      const second = await createAccount({
        holderName: "Bruno",
        initialBalanceCents: 0,
        password: nfd,
        passwordConfirmation: nfd,
      });
      assert.equal(
        (await login(second.accountNumber, nfc)).account.id,
        second.id,
      );
    });
  });

  describe("limite de tentativas (FR3)", () => {
    it("a tentativa bloqueada não chama verify, não cria sessão e não toca na existente", async () => {
      const accountA = await legacyAccount("Ana", PASSWORD_A);
      const accountB = await legacyAccount("Bruno", PASSWORD_B);
      const sessionA = (await login(accountA.accountNumber, PASSWORD_A))
        .sessionId;
      for (let i = 0; i < 5; i += 1) {
        await failure(login(accountB.accountNumber, PASSWORD_A));
      }
      calls = [];
      const refused = await failure(
        login(accountB.accountNumber, PASSWORD_B, sessionA),
      );
      assert.equal(refused?.code, "TOO_MANY_LOGIN_ATTEMPTS");
      assert.equal(calls.length, 0);
      assert.equal(revalidate(sessionA), accountA.id);
    });

    it("10 logins simultâneos errados do mesmo número: só 5 chamam verify", async () => {
      const account = await legacyAccount("Ana", PASSWORD_A);
      controlledVerifier();
      const attempts = Array.from({ length: 10 }, () =>
        login(account.accountNumber, PASSWORD_B),
      );
      assert.equal(pending.length, 5);
      for (const call of pending) call.resolve(false);
      const results = await Promise.allSettled(attempts);
      const codes = results.map((r) =>
        r.status === "rejected" ? (r.reason as { code: string }).code : "ok",
      );
      assert.equal(
        codes.filter((c) => c === "INVALID_CREDENTIALS").length,
        5,
      );
      assert.equal(
        codes.filter((c) => c === "TOO_MANY_LOGIN_ATTEMPTS").length,
        5,
      );
    });

    it("21 logins válidos simultâneos: o 21º recebe 429; as vagas voltam depois", async () => {
      const hash = await hashPassword(PASSWORD_A);
      const accounts: Account[] = [];
      for (let i = 0; i < 21; i += 1) {
        accounts.push(await legacyAccount(`Titular ${i}`, PASSWORD_A, hash));
      }
      controlledVerifier();
      const attempts = accounts.map((account) =>
        login(account.accountNumber, PASSWORD_A),
      );
      assert.equal(pending.length, 20);
      const last = await failure(attempts[20] as Promise<unknown>);
      assert.equal(last?.code, "TOO_MANY_LOGIN_ATTEMPTS");
      for (const call of pending) call.resolve(true);
      const results = await Promise.allSettled(attempts.slice(0, 20));
      assert.equal(
        results.every((r) => r.status === "fulfilled"),
        true,
      );
      // As reservas dos 20 sucessos foram desfeitas: um login novo entra.
      pending = [];
      spyVerifier();
      const again = await login(
        (accounts[20] as Account).accountNumber,
        PASSWORD_A,
      );
      assert.equal(again.account.id, (accounts[20] as Account).id);
    });

    it("um erro interno do verificador desfaz a reserva", async () => {
      const account = await legacyAccount("Ana", PASSWORD_A);
      setPasswordVerifier(async () => {
        throw new Error("falha simulada");
      });
      for (let i = 0; i < 6; i += 1) {
        await assert.rejects(login(account.accountNumber, PASSWORD_A), {
          message: "falha simulada",
        });
      }
      spyVerifier();
      const result = await login(account.accountNumber, PASSWORD_A);
      assert.equal(result.account.id, account.id);
    });

    it("login correto apaga a contagem do número", async () => {
      const account = await legacyAccount("Ana", PASSWORD_A);
      for (let i = 0; i < 4; i += 1) {
        await failure(login(account.accountNumber, PASSWORD_B));
      }
      await login(account.accountNumber, PASSWORD_A);
      for (let i = 0; i < 4; i += 1) {
        const refused = await failure(login(account.accountNumber, PASSWORD_B));
        assert.equal(refused?.code, "INVALID_CREDENTIALS");
      }
    });

    it("liquidação de ticket antigo: o erro atrasado não mexe na janela nova", async () => {
      const account = await legacyAccount("Ana", PASSWORD_A);
      controlledVerifier();
      const attemptA = login(account.accountNumber, PASSWORD_B); // errada, aberta
      const attemptB = login(account.accountNumber, PASSWORD_A); // certa, aberta
      assert.equal(pending.length, 2);
      const [callA, callB] = pending as [Pending, Pending];
      callB.resolve(true); // B termina e apaga a entrada
      await attemptB;

      // C: falha nova, abre uma janela nova com 1 falha.
      const attemptC = login(account.accountNumber, PASSWORD_B);
      const callC = pending[2] as Pending;
      callC.resolve(false);
      assert.equal((await failure(attemptC))?.code, "INVALID_CREDENTIALS");

      // A termina com erro interno, atrasado: a janela nova continua com 1.
      callA.reject(new Error("falha atrasada"));
      await assert.rejects(attemptA, { message: "falha atrasada" });

      // C mais 4 falhas somam 5 (todas 401); a seguinte recebe 429.
      pending = [];
      spyVerifier();
      for (let i = 0; i < 4; i += 1) {
        const refused = await failure(login(account.accountNumber, PASSWORD_B));
        assert.equal(refused?.code, "INVALID_CREDENTIALS");
      }
      const blocked = await failure(login(account.accountNumber, PASSWORD_B));
      assert.equal(blocked?.code, "TOO_MANY_LOGIN_ATTEMPTS");
    });
  });
});
