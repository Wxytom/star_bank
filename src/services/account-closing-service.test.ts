import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { DomainError } from "../errors/domain-error.js";
import type { Account } from "../models/account.js";
import { closeAccount } from "./account-closing-service.js";
import { createAccount } from "./account-creation-service.js";
import { findAccountById, resetAccountStore } from "./account-service.js";
import { listMyTransfers } from "./history-service.js";
import { resetTransferStore, transfer } from "./transfer-service.js";

const PASSWORD = "frase de teste do caixa!";

let ana: Account;
let bruno: Account;
let carla: Account;

function newAccount(holderName: string, initialBalanceCents: number) {
  return createAccount({
    holderName,
    initialBalanceCents,
    password: PASSWORD,
    passwordConfirmation: PASSWORD,
  });
}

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
  beforeEach(async () => {
    resetAccountStore();
    resetTransferStore();
    ana = await newAccount("Ana", 100000);
    bruno = await newAccount("Bruno", 50000);
    carla = await newAccount("Carla", 0);
  });

  afterEach(() => {
    mock.restoreAll();
  });

  it("encerra a conta com saldo zero e devolve status e closedAt", () => {
    const closed = closeAccount(carla.id);
    assert.equal(closed.status, "closed");
    assert.equal(typeof closed.closedAt, "string");
    assert.equal(findAccountById(carla.id)?.status, "closed");
  });

  it("recusa a conta com saldo e não muda nada", () => {
    assert.equal(
      codeOf(() => closeAccount(ana.id)),
      "BALANCE_NOT_ZERO",
    );
    const found = findAccountById(ana.id);
    assert.equal(found?.status, "active");
    assert.equal(found?.closedAt, null);
    assert.equal(found?.balanceCents, 100000);
  });

  it("recusa a conta já encerrada e mantém o closedAt original (FR7.3)", () => {
    const first = closeAccount(carla.id);
    assert.equal(
      codeOf(() => closeAccount(carla.id)),
      "ACCOUNT_ALREADY_CLOSED",
    );
    assert.equal(findAccountById(carla.id)?.closedAt, first.closedAt);
  });

  it("mantém o extrato da conta encerrada com as transferências antigas", () => {
    const sent = transfer({
      idempotencyKey: "k1",
      fromAccountId: bruno.id,
      toAccountNumber: carla.accountNumber,
      amountCents: 1000,
    });
    const back = transfer({
      idempotencyKey: "k2",
      fromAccountId: carla.id,
      toAccountNumber: bruno.accountNumber,
      amountCents: 1000,
    });
    closeAccount(carla.id);
    assert.deepEqual(
      listMyTransfers(carla.id).map((item) => item.id),
      [back.id, sent.id],
    );
  });

  it("as linhas de log de recusa levam só o code (NFR5)", () => {
    const warn = mock.method(console, "warn", () => undefined);
    codeOf(() => closeAccount(ana.id));
    closeAccount(carla.id);
    codeOf(() => closeAccount(carla.id));
    const text = JSON.stringify(warn.mock.calls.map((c) => c.arguments));
    assert.ok(text.includes("BALANCE_NOT_ZERO"));
    assert.ok(text.includes("ACCOUNT_ALREADY_CLOSED"));
    assert.ok(!text.includes(ana.id));
    assert.ok(!text.includes(carla.id));
    assert.ok(!text.includes(ana.accountNumber));
  });
});
