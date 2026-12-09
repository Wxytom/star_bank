import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { DomainError } from "../errors/domain-error.js";
import { closeAccount } from "./account-closing-service.js";
import {
  addAccount,
  findAccountById,
  resetAccountStore,
} from "./account-service.js";
import {
  listTransfers,
  resetTransferStore,
  transfer,
} from "./transfer-service.js";

const ANA = "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01";
const BRUNO = "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02";
const CARLA = "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e03";

function balance(id: string): number | undefined {
  return findAccountById(id)?.balanceCents;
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

describe("transfer-service", () => {
  beforeEach(() => {
    resetAccountStore();
    resetTransferStore();
  });

  it("conclui a transferência, muda os dois saldos e aparece no histórico", () => {
    const created = transfer({
      idempotencyKey: "k1",
      fromAccountId: ANA,
      toAccountId: BRUNO,
      amountCents: 2500,
    });
    assert.equal(balance(ANA), 97500);
    assert.equal(balance(BRUNO), 52500);
    assert.deepEqual(listTransfers(), [created]);
  });

  it("devolve a original num reenvio com os mesmos dados, sem mudar saldos", () => {
    const input = {
      idempotencyKey: "k1",
      fromAccountId: ANA,
      toAccountId: BRUNO,
      amountCents: 2500,
    };
    const first = transfer(input);
    const again = transfer({ ...input, fromAccountId: ANA.toUpperCase() });
    assert.deepEqual(again, first);
    assert.equal(balance(ANA), 97500);
    assert.equal(listTransfers().length, 1);
  });

  it("recusa com conflito um reenvio com dados diferentes", () => {
    transfer({
      idempotencyKey: "k1",
      fromAccountId: ANA,
      toAccountId: BRUNO,
      amountCents: 2500,
    });
    const code = codeOf(() =>
      transfer({
        idempotencyKey: "k1",
        fromAccountId: ANA,
        toAccountId: BRUNO,
        amountCents: 2600,
      }),
    );
    assert.equal(code, "IDEMPOTENCY_KEY_CONFLICT");
    assert.equal(balance(ANA), 97500);
  });

  it("segue a ordem de FR2.9: SAME_ACCOUNT vem antes de INSUFFICIENT_BALANCE", () => {
    const code = codeOf(() =>
      transfer({
        idempotencyKey: "k1",
        fromAccountId: CARLA,
        toAccountId: CARLA,
        amountCents: 999999,
      }),
    );
    assert.equal(code, "SAME_ACCOUNT");
  });

  it("uma recusa não muda saldos nem registra a chave", () => {
    const refused = {
      idempotencyKey: "k1",
      fromAccountId: CARLA,
      toAccountId: ANA,
      amountCents: 100,
    };
    assert.equal(
      codeOf(() => transfer(refused)),
      "INSUFFICIENT_BALANCE",
    );
    assert.equal(balance(CARLA), 0);
    assert.equal(balance(ANA), 100000);
    assert.equal(listTransfers().length, 0);
    // A chave continua livre: os mesmos dados, agora de uma conta com saldo, passam.
    const ok = transfer({ ...refused, fromAccountId: ANA, toAccountId: CARLA });
    assert.equal(ok.amountCents, 100);
  });

  it("recusa quando o destino passaria do limite seguro", () => {
    addAccount({
      id: "00000000-0000-4000-8000-000000000001",
      holderName: "Quase no limite",
      balanceCents: Number.MAX_SAFE_INTEGER - 5,
      createdAt: "2026-02-01T00:00:00.000Z",
    });
    const code = codeOf(() =>
      transfer({
        idempotencyKey: "k1",
        fromAccountId: ANA,
        toAccountId: "00000000-0000-4000-8000-000000000001",
        amountCents: 10,
      }),
    );
    assert.equal(code, "BALANCE_LIMIT_EXCEEDED");
    assert.equal(balance(ANA), 100000);
  });

  it("recusa a transferência para conta encerrada e não muda saldos", () => {
    closeAccount(CARLA);
    const code = codeOf(() =>
      transfer({
        idempotencyKey: "k1",
        fromAccountId: ANA,
        toAccountId: CARLA,
        amountCents: 100,
      }),
    );
    assert.equal(code, "ACCOUNT_CLOSED");
    assert.equal(balance(ANA), 100000);
    assert.equal(balance(CARLA), 0);
    assert.equal(listTransfers().length, 0);
  });
});
