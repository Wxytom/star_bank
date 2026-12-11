import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { createAccount } from "./account-creation-service.js";
import {
  findAccountById,
  getPasswordHash,
  resetAccountStore,
  toAccountView,
} from "./account-service.js";

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const PASSWORD = "Teste123Senha4";

function input(overrides: Partial<Parameters<typeof createAccount>[0]> = {}) {
  return {
    holderName: "Ana",
    initialBalanceCents: 10000,
    password: PASSWORD,
    passwordConfirmation: PASSWORD,
    ...overrides,
  };
}

async function codeOf(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return (error as { code?: unknown }).code;
  }
  return undefined;
}

describe("account-creation-service", () => {
  beforeEach(() => {
    resetAccountStore();
  });

  it("cria conta válida com número de 8 dígitos, agência, data e hash guardado", async () => {
    const before = Date.now();
    const account = await createAccount(input({ holderName: "  Ana  " }));
    assert.match(account.id, UUID_V4);
    assert.match(account.accountNumber, /^[0-9]{8}$/);
    assert.equal(account.agency, "000-1");
    assert.match(account.openedOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(account.holderName, "Ana");
    assert.equal(account.balanceCents, 10000);
    const created = Date.parse(account.createdAt);
    assert.ok(created >= before && created <= Date.now());
    assert.equal(findAccountById(account.id)?.id, account.id);
    assert.ok(getPasswordHash(account.id)?.startsWith("$argon2id$"));
  });

  it("a resposta do cadastro não tem senha nem hash (FR5.2)", async () => {
    const account = await createAccount(input());
    const text = JSON.stringify(toAccountView(account));
    assert.ok(!text.includes(PASSWORD));
    assert.ok(!text.includes("argon2"));
    assert.ok(!text.includes("password"));
  });

  it("aceita nome repetido e gera outra conta com outro número", async () => {
    const first = await createAccount(input());
    const second = await createAccount(input());
    assert.notEqual(first.id, second.id);
    assert.notEqual(first.accountNumber, second.accountNumber);
  });

  it("recusa nome só com espaços e nome com 101 caracteres", async () => {
    assert.equal(
      await codeOf(createAccount(input({ holderName: "   " }))),
      "VALIDATION_ERROR",
    );
    assert.equal(
      await codeOf(createAccount(input({ holderName: "a".repeat(101) }))),
      "VALIDATION_ERROR",
    );
  });

  it("recusa saldo fracionário, negativo e acima do limite seguro", async () => {
    for (const initialBalanceCents of [10.5, -1, Number.MAX_SAFE_INTEGER + 1]) {
      assert.equal(
        await codeOf(createAccount(input({ initialBalanceCents }))),
        "INVALID_AMOUNT",
      );
    }
  });

  it("aceita saldo 0 e guarda -0 como 0", async () => {
    const zero = await createAccount(input({ initialBalanceCents: 0 }));
    assert.equal(zero.balanceCents, 0);
    const negativeZero = await createAccount(
      input({ initialBalanceCents: -0 }),
    );
    assert.ok(Object.is(negativeZero.balanceCents, 0));
  });

  it("recusa senha com 13 e com 15 caracteres e com símbolo", async () => {
    for (const password of [
      "Teste123Senha",
      "Teste123Senha45",
      "Teste123Senh!4",
      "",
    ]) {
      assert.equal(
        await codeOf(
          createAccount(input({ password, passwordConfirmation: password })),
        ),
        "INVALID_PASSWORD",
      );
    }
  });

  it("recusa confirmação diferente da senha", async () => {
    assert.equal(
      await codeOf(
        createAccount(input({ passwordConfirmation: "Teste123Senha5" })),
      ),
      "PASSWORD_MISMATCH",
    );
  });

  it("segue a ordem de D8: nome, saldo, formato da senha e confirmação", async () => {
    const bad = {
      holderName: "",
      initialBalanceCents: -1,
      password: "curta",
      passwordConfirmation: "outra",
    };
    assert.equal(await codeOf(createAccount(bad)), "VALIDATION_ERROR");
    assert.equal(
      await codeOf(createAccount({ ...bad, holderName: "Ana" })),
      "INVALID_AMOUNT",
    );
    assert.equal(
      await codeOf(
        createAccount({ ...bad, holderName: "Ana", initialBalanceCents: 0 }),
      ),
      "INVALID_PASSWORD",
    );
    assert.equal(
      await codeOf(
        createAccount({
          ...bad,
          holderName: "Ana",
          initialBalanceCents: 0,
          password: PASSWORD,
        }),
      ),
      "PASSWORD_MISMATCH",
    );
  });

  it("uma recusa não guarda conta", async () => {
    await codeOf(createAccount(input({ holderName: "" })));
    await codeOf(createAccount(input({ passwordConfirmation: "x" })));
    const ok = await createAccount(input());
    assert.ok(findAccountById(ok.id));
  });
});
