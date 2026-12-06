import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { createAccount } from "./account-creation-service.js";
import { listAccounts, resetAccountStore } from "./account-service.js";

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function codeOf(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return (error as { code?: unknown }).code;
  }
  return undefined;
}

describe("account-creation-service", () => {
  beforeEach(() => {
    resetAccountStore();
  });

  it("cria conta válida com UUID novo, saldo e createdAt real, presente na lista", () => {
    const before = Date.now();
    const account = createAccount({
      holderName: "  Ana  ",
      initialBalanceCents: 10000,
    });
    assert.match(account.id, UUID_V4);
    assert.equal(account.holderName, "Ana");
    assert.equal(account.balanceCents, 10000);
    const created = Date.parse(account.createdAt);
    assert.ok(created >= before && created <= Date.now());
    assert.ok(listAccounts().some((a) => a.id === account.id));
  });

  it("aceita nome repetido e gera outra conta", () => {
    const first = createAccount({ holderName: "Ana", initialBalanceCents: 1 });
    const second = createAccount({ holderName: "Ana", initialBalanceCents: 1 });
    assert.notEqual(first.id, second.id);
    assert.equal(listAccounts().length, 5);
  });

  it("recusa nome só com espaços e nome com 101 caracteres", () => {
    assert.equal(
      codeOf(() =>
        createAccount({ holderName: "   ", initialBalanceCents: 0 }),
      ),
      "VALIDATION_ERROR",
    );
    assert.equal(
      codeOf(() =>
        createAccount({ holderName: "a".repeat(101), initialBalanceCents: 0 }),
      ),
      "VALIDATION_ERROR",
    );
  });

  it("recusa saldo fracionário, negativo e acima do limite seguro", () => {
    for (const initialBalanceCents of [10.5, -1, Number.MAX_SAFE_INTEGER + 1]) {
      assert.equal(
        codeOf(() => createAccount({ holderName: "Ana", initialBalanceCents })),
        "INVALID_AMOUNT",
      );
    }
  });

  it("aceita saldo 0 e guarda -0 como 0", () => {
    assert.equal(
      createAccount({ holderName: "Zero", initialBalanceCents: 0 })
        .balanceCents,
      0,
    );
    const negativeZero = createAccount({
      holderName: "Zero",
      initialBalanceCents: -0,
    });
    assert.ok(Object.is(negativeZero.balanceCents, 0));
  });

  it("uma recusa não acrescenta conta", () => {
    const before = listAccounts().length;
    codeOf(() => createAccount({ holderName: "", initialBalanceCents: 0 }));
    codeOf(() => createAccount({ holderName: "Ana", initialBalanceCents: -1 }));
    assert.equal(listAccounts().length, before);
  });
});
