import assert from "node:assert/strict";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";
import { createAccount } from "./account-creation-service.js";
import { resetAccountStore, getPasswordHash } from "./account-service.js";
import { login, setPasswordVerifier } from "./auth-service.js";
import {
  getDummyHash,
  initPasswordHasher,
  verifyPassword,
} from "./password-hasher.js";
import {
  resetSessionStore,
  revalidate,
  validateAndTouch,
} from "./session-service.js";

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

async function newAccount(holderName: string, password: string) {
  return createAccount({
    holderName,
    initialBalanceCents: 0,
    password,
    passwordConfirmation: password,
  });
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
  });

  beforeEach(() => {
    resetAccountStore();
    resetSessionStore();
    spyVerifier();
  });

  afterEach(() => {
    setPasswordVerifier();
  });

  it("entra com número e senha certos e cria a sessão da conta (FR3.2)", async () => {
    const account = await newAccount("Ana", PASSWORD_A);
    const result = await login(account.accountNumber, PASSWORD_A);
    assert.equal(result.account.id, account.id);
    assert.equal(validateAndTouch(result.sessionId), account.id);
  });

  it("conta encerrada entra (FR3.4)", async () => {
    const account = await newAccount("Ana", PASSWORD_A);
    const { closeAccount } = await import("./account-closing-service.js");
    closeAccount(account.id);
    const result = await login(account.accountNumber, PASSWORD_A);
    assert.equal(result.account.status, "closed");
  });

  it("os três casos de falha chamam verify uma vez e dão a mesma resposta (FR3.3, NFR4)", async () => {
    const account = await newAccount("Ana", PASSWORD_A);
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
    const accountA = await newAccount("Ana", PASSWORD_A);
    const accountB = await newAccount("Bruno", PASSWORD_B);
    const sessionA = (await login(accountA.accountNumber, PASSWORD_A))
      .sessionId;
    const sessionB = (await login(accountB.accountNumber, PASSWORD_B, sessionA))
      .sessionId;
    assert.equal(revalidate(sessionA), undefined);
    assert.equal(revalidate(sessionB), accountB.id);
  });

  it("entrar duas vezes em B invalida o primeiro identificador (FR4.6)", async () => {
    const accountB = await newAccount("Bruno", PASSWORD_B);
    const first = (await login(accountB.accountNumber, PASSWORD_B)).sessionId;
    const second = (await login(accountB.accountNumber, PASSWORD_B)).sessionId;
    assert.notEqual(first, second);
    assert.equal(revalidate(first), undefined);
    assert.equal(revalidate(second), accountB.id);
  });

  it("um login errado de B mantém a sessão de A (D2)", async () => {
    const accountA = await newAccount("Ana", PASSWORD_A);
    const accountB = await newAccount("Bruno", PASSWORD_B);
    const sessionA = (await login(accountA.accountNumber, PASSWORD_A))
      .sessionId;
    const refused = await failure(
      login(accountB.accountNumber, PASSWORD_A, sessionA),
    );
    assert.equal(refused?.code, "INVALID_CREDENTIALS");
    assert.equal(revalidate(sessionA), accountA.id);
  });
});
