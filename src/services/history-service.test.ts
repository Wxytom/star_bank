import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import type { Account } from "../models/account.js";
import { createAccount } from "./account-creation-service.js";
import { findAccountById, resetAccountStore } from "./account-service.js";
import { getMyTransfer, listMyTransfers } from "./history-service.js";
import {
  listTransfers,
  resetTransferStore,
  transfer,
} from "./transfer-service.js";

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

function codeOf(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return (error as { code?: unknown }).code;
  }
  return undefined;
}

describe("history-service", () => {
  beforeEach(async () => {
    resetAccountStore();
    resetTransferStore();
    ana = await newAccount("Ana", 100000);
    bruno = await newAccount("Bruno", 50000);
    carla = await newAccount("Carla", 0);
  });

  it("busca uma transferência de que a conta faz parte, com os campos de D6", () => {
    const created = transfer({
      idempotencyKey: "chave-1",
      fromAccountId: ana.id,
      toAccountNumber: bruno.accountNumber,
      amountCents: 1000,
    });
    const found = getMyTransfer(ana.id, created.id);
    assert.deepEqual(Object.keys(found).sort(), [
      "amountCents",
      "counterparty",
      "createdAt",
      "direction",
      "id",
    ]);
    assert.equal(found.direction, "sent");
    assert.equal(getMyTransfer(bruno.id, created.id).direction, "received");
  });

  it("transferência inexistente e transferência de outras contas dão o mesmo erro (FR7.4)", () => {
    const created = transfer({
      idempotencyKey: "chave-1",
      fromAccountId: ana.id,
      toAccountNumber: bruno.accountNumber,
      amountCents: 1000,
    });
    const fail = (id: string) => {
      try {
        getMyTransfer(carla.id, id);
      } catch (error) {
        const { code, message } = error as { code: string; message: string };
        return { code, message };
      }
      return undefined;
    };
    const alheia = fail(created.id);
    const inexistente = fail("3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5eff");
    assert.equal(alheia?.code, "TRANSFER_NOT_FOUND");
    assert.deepEqual(alheia, inexistente);
  });

  it("o extrato de Bruno traz enviadas e recebidas, a mais recente primeiro", () => {
    const first = transfer({
      idempotencyKey: "chave-1",
      fromAccountId: ana.id,
      toAccountNumber: bruno.accountNumber,
      amountCents: 1000,
    });
    const second = transfer({
      idempotencyKey: "chave-2",
      fromAccountId: bruno.id,
      toAccountNumber: carla.accountNumber,
      amountCents: 500,
    });
    assert.deepEqual(
      listMyTransfers(bruno.id).map((item) => item.id),
      [second.id, first.id],
    );
  });

  it("o extrato só traz transferências da própria conta; sem nenhuma, a lista é vazia", () => {
    transfer({
      idempotencyKey: "chave-1",
      fromAccountId: ana.id,
      toAccountNumber: bruno.accountNumber,
      amountCents: 1000,
    });
    assert.deepEqual(listMyTransfers(carla.id), []);
    assert.equal(listMyTransfers(ana.id).length, 1);
  });

  it("transferência com id mal formado não é encontrada", () => {
    assert.equal(
      codeOf(() => getMyTransfer(ana.id, "nao-e-uuid")),
      "TRANSFER_NOT_FOUND",
    );
  });

  it("as consultas não mudam saldos nem a lista de transferências", () => {
    const created = transfer({
      idempotencyKey: "chave-1",
      fromAccountId: ana.id,
      toAccountNumber: bruno.accountNumber,
      amountCents: 1000,
    });
    const balancesBefore = [ana, bruno, carla].map(
      (a) => findAccountById(a.id)?.balanceCents,
    );
    const transfersBefore = JSON.stringify(listTransfers());
    getMyTransfer(ana.id, created.id);
    listMyTransfers(ana.id);
    listMyTransfers(bruno.id);
    assert.deepEqual(
      [ana, bruno, carla].map((a) => findAccountById(a.id)?.balanceCents),
      balancesBefore,
    );
    assert.equal(JSON.stringify(listTransfers()), transfersBefore);
  });
});
