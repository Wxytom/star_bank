import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { listAccounts, resetAccountStore } from "./account-service.js";
import { getTransfer, listAccountTransfers } from "./history-service.js";
import {
  listTransfers,
  resetTransferStore,
  transfer,
} from "./transfer-service.js";

const ANA = "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01";
const BRUNO = "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02";
const CARLA = "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e03";

function codeOf(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return (error as { code?: unknown }).code;
  }
  return undefined;
}

describe("history-service", () => {
  beforeEach(() => {
    resetAccountStore();
    resetTransferStore();
  });

  it("busca uma transferência existente com os cinco campos", () => {
    const created = transfer({
      idempotencyKey: "chave-1",
      fromAccountId: ANA,
      toAccountId: BRUNO,
      amountCents: 1000,
    });
    const found = getTransfer(created.id);
    assert.deepEqual(Object.keys(found).sort(), [
      "amountCents",
      "createdAt",
      "fromAccountId",
      "id",
      "toAccountId",
    ]);
    assert.deepEqual(found, created);
  });

  it("id de transferência inexistente dá TRANSFER_NOT_FOUND", () => {
    assert.equal(
      codeOf(() => getTransfer("3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5eff")),
      "TRANSFER_NOT_FOUND",
    );
  });

  it("histórico de Bruno traz enviadas e recebidas, a mais recente primeiro", () => {
    const first = transfer({
      idempotencyKey: "chave-1",
      fromAccountId: ANA,
      toAccountId: BRUNO,
      amountCents: 1000,
    });
    const second = transfer({
      idempotencyKey: "chave-2",
      fromAccountId: BRUNO,
      toAccountId: CARLA,
      amountCents: 500,
    });
    const history = listAccountTransfers(BRUNO);
    assert.deepEqual(
      history.map((item) => item.id),
      [second.id, first.id],
    );
  });

  it("conta sem transferências devolve lista vazia", () => {
    transfer({
      idempotencyKey: "chave-1",
      fromAccountId: ANA,
      toAccountId: BRUNO,
      amountCents: 1000,
    });
    assert.deepEqual(listAccountTransfers(CARLA), []);
  });

  it("conta inexistente dá ACCOUNT_NOT_FOUND", () => {
    assert.equal(
      codeOf(() =>
        listAccountTransfers("3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5eff"),
      ),
      "ACCOUNT_NOT_FOUND",
    );
  });

  it("as consultas não mudam saldos nem a lista geral", () => {
    const created = transfer({
      idempotencyKey: "chave-1",
      fromAccountId: ANA,
      toAccountId: BRUNO,
      amountCents: 1000,
    });
    const balancesBefore = JSON.stringify(listAccounts());
    const transfersBefore = JSON.stringify(listTransfers());
    getTransfer(created.id);
    listAccountTransfers(ANA);
    listAccountTransfers(BRUNO);
    assert.equal(JSON.stringify(listAccounts()), balancesBefore);
    assert.equal(JSON.stringify(listTransfers()), transfersBefore);
  });
});
