import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { createAccount } from "./account-creation-service.js";
import {
  findAccountById,
  findAccountByNumber,
  getPasswordHash,
  resetAccountStore,
  setAccountNumberDrawer,
  toAccountView,
} from "./account-service.js";

const PASSWORD = "frase de teste do caixa!";

function newAccount(holderName: string, initialBalanceCents = 0) {
  return createAccount({
    holderName,
    initialBalanceCents,
    password: PASSWORD,
    passwordConfirmation: PASSWORD,
  });
}

describe("account-service", () => {
  beforeEach(() => {
    resetAccountStore();
  });

  afterEach(() => {
    setAccountNumberDrawer();
  });

  it("começa vazio: nenhuma conta cadastrada (FR1.1)", () => {
    assert.equal(findAccountByNumber("00000001"), undefined);
    assert.equal(
      findAccountById("3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01"),
      undefined,
    );
  });

  it("encontra a conta pelo número e pelo UUID, inclusive em maiúsculas", async () => {
    const account = await newAccount("Ana");
    assert.equal(findAccountByNumber(account.accountNumber)?.id, account.id);
    assert.equal(findAccountById(account.id.toUpperCase())?.id, account.id);
  });

  it("devolve undefined para número inexistente", async () => {
    await newAccount("Ana");
    assert.equal(findAccountByNumber("00000000"), undefined);
  });

  it("toAccountView não leva UUID, senha nem hash (D6)", async () => {
    const account = await newAccount("Ana", 500);
    const view = toAccountView(account);
    assert.deepEqual(Object.keys(view).sort(), [
      "accountNumber",
      "agency",
      "balanceCents",
      "closedAt",
      "holderName",
      "openedOn",
      "status",
    ]);
    const text = JSON.stringify(view);
    assert.ok(!text.includes(account.id));
    assert.ok(!text.includes(PASSWORD));
    assert.ok(!text.includes("argon2"));
  });

  it("o hash fica fora do objeto da conta e só sai por getPasswordHash", async () => {
    const account = await newAccount("Ana");
    assert.ok(!JSON.stringify(account).includes("argon2"));
    assert.ok(getPasswordHash(account.id)?.startsWith("$argon2id$"));
  });

  it("sorteia de novo quando o número já existe", async () => {
    const first = await newAccount("Ana");
    const numbers = [first.accountNumber, first.accountNumber, "12345678"];
    setAccountNumberDrawer(() => numbers.shift() ?? "99999999");
    const second = await newAccount("Bruno");
    assert.equal(second.accountNumber, "12345678");
  });

  it("desiste depois de 1000 tentativas, com erro interno e sem guardar a conta", async () => {
    const first = await newAccount("Ana");
    let calls = 0;
    setAccountNumberDrawer(() => {
      calls += 1;
      return first.accountNumber;
    });
    await assert.rejects(() => newAccount("Bruno"), /número de conta livre/);
    assert.equal(calls, 1000);
    assert.equal(findAccountByNumber(first.accountNumber)?.id, first.id);
  });
});
