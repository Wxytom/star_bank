import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { DomainError } from "../errors/domain-error.js";
import { closeAccount } from "./account-closing-service.js";
import { findAccountById, resetAccountStore } from "./account-service.js";
import { listAccountTransfers } from "./history-service.js";
import { resetTransferStore, transfer } from "./transfer-service.js";

const ANA = "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01";
const BRUNO = "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02";
const CARLA = "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e03";

function codeOf(fn: () => unknown): string {
  try {
    fn();
  } catch (error) {
    if (error instanceof DomainError) return error.code;
    throw error;
  }
  return "NO_ERROR";
}

describe("account-closing-service", () => {
  beforeEach(() => {
    resetAccountStore();
    resetTransferStore();
  });

  it("encerra a conta com saldo zero e devolve status e closedAt", () => {
    const closed = closeAccount(CARLA);
    assert.equal(closed.status, "closed");
    assert.equal(typeof closed.closedAt, "string");
    assert.equal(findAccountById(CARLA)?.status, "closed");
  });

  it("recusa a conta com saldo e não muda nada", () => {
    assert.equal(
      codeOf(() => closeAccount(ANA)),
      "BALANCE_NOT_ZERO",
    );
    const ana = findAccountById(ANA);
    assert.equal(ana?.status, "active");
    assert.equal(ana?.closedAt, null);
    assert.equal(ana?.balanceCents, 100000);
  });

  it("recusa a conta já encerrada e mantém o closedAt original", () => {
    const first = closeAccount(CARLA);
    assert.equal(
      codeOf(() => closeAccount(CARLA)),
      "ACCOUNT_ALREADY_CLOSED",
    );
    assert.equal(findAccountById(CARLA)?.closedAt, first.closedAt);
  });

  it("mantém o extrato da conta encerrada com as transferências antigas", () => {
    const sent = transfer({
      idempotencyKey: "k1",
      fromAccountId: BRUNO,
      toAccountId: CARLA,
      amountCents: 1000,
    });
    const back = transfer({
      idempotencyKey: "k2",
      fromAccountId: CARLA,
      toAccountId: BRUNO,
      amountCents: 1000,
    });
    closeAccount(CARLA);
    assert.deepEqual(listAccountTransfers(CARLA), [back, sent]);
  });
});
