import { randomUUID } from "node:crypto";
import { DomainError } from "../errors/domain-error.js";
import type { IdempotencyRecord } from "../models/idempotency-record.js";
import type { StoredTransfer, Transfer } from "../models/transfer.js";
import { credit, debit, findAccountById } from "./account-service.js";
import { logTransferCompleted } from "./logger.js";
import { isUuid, normalizeId } from "./uuid.js";

export interface TransferInput {
  readonly idempotencyKey: string;
  readonly fromAccountId: string;
  readonly toAccountId: string;
  readonly amountCents: number;
}

const MAX_BALANCE = BigInt(Number.MAX_SAFE_INTEGER);

// Estado em memória: transferências na ordem de inserção e chaves já usadas.
const transfers: StoredTransfer[] = [];
const transfersById = new Map<string, StoredTransfer>();
const idempotencyRecords = new Map<string, IdempotencyRecord>();
let lastInsertionOrder = 0;

/** Zera transferências e chaves (início da aplicação e testes). */
export function resetTransferStore(): void {
  transfers.length = 0;
  transfersById.clear();
  idempotencyRecords.clear();
  lastInsertionOrder = 0;
}

/**
 * Passos 4 a 6 de FR2.9 numa única função síncrona, sem await (NFR4.1).
 * Todas as verificações acontecem antes de qualquer gravação (NFR4.5).
 */
export function transfer(input: TransferInput): Transfer {
  const fromId = normalizeId(input.fromAccountId);
  const toId = normalizeId(input.toAccountId);

  // Passo 4: chave já usada (BR2.4).
  const record = idempotencyRecords.get(input.idempotencyKey);
  if (record) {
    const same =
      record.fromAccountId === fromId &&
      record.toAccountId === toId &&
      record.amountCents === input.amountCents;
    if (!same) {
      throw new DomainError(
        "IDEMPOTENCY_KEY_CONFLICT",
        "Esta Idempotency-Key já foi usada em outra transferência com dados diferentes.",
      );
    }
    const original = transfersById.get(record.transferId);
    if (!original) {
      throw new Error(
        "Registro de idempotência sem transferência correspondente",
      );
    }
    return original.transfer;
  }

  // Passo 5, em ordem (BR2.5 a BR2.10).
  if (!isUuid(input.fromAccountId)) {
    throw new DomainError("INVALID_ID", "fromAccountId não é um UUID válido.");
  }
  if (!isUuid(input.toAccountId)) {
    throw new DomainError("INVALID_ID", "toAccountId não é um UUID válido.");
  }
  const from = findAccountById(fromId);
  if (!from) {
    throw new DomainError(
      "ACCOUNT_NOT_FOUND",
      "A conta de origem não foi encontrada.",
    );
  }
  const to = findAccountById(toId);
  if (!to) {
    throw new DomainError(
      "ACCOUNT_NOT_FOUND",
      "A conta de destino não foi encontrada.",
    );
  }
  if (from.status === "closed") {
    throw new DomainError(
      "ACCOUNT_CLOSED",
      "A conta de origem está encerrada.",
    );
  }
  if (to.status === "closed") {
    throw new DomainError(
      "ACCOUNT_CLOSED",
      "A conta de destino está encerrada.",
    );
  }
  if (fromId === toId) {
    throw new DomainError(
      "SAME_ACCOUNT",
      "A conta de origem e a de destino devem ser diferentes.",
    );
  }
  const amount = input.amountCents;
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new DomainError(
      "INVALID_AMOUNT",
      "amountCents deve ser um inteiro maior que zero e no máximo 9007199254740991.",
    );
  }
  if (from.balanceCents < amount) {
    throw new DomainError(
      "INSUFFICIENT_BALANCE",
      "Saldo insuficiente na conta de origem.",
    );
  }
  if (BigInt(to.balanceCents) + BigInt(amount) > MAX_BALANCE) {
    throw new DomainError(
      "BALANCE_LIMIT_EXCEEDED",
      "O saldo da conta de destino passaria do limite de 9007199254740991 centavos.",
    );
  }

  // Passo 6: operação atômica (BR2.12). Nenhuma verificação pode mais falhar.
  const created: Transfer = {
    id: randomUUID(),
    fromAccountId: fromId,
    toAccountId: toId,
    amountCents: amount,
    createdAt: new Date().toISOString(),
  };
  lastInsertionOrder += 1;
  const stored: StoredTransfer = {
    transfer: created,
    insertionOrder: lastInsertionOrder,
  };
  debit(fromId, amount);
  credit(toId, amount);
  transfers.push(stored);
  transfersById.set(created.id, stored);
  idempotencyRecords.set(input.idempotencyKey, {
    key: input.idempotencyKey,
    fromAccountId: fromId,
    toAccountId: toId,
    amountCents: amount,
    transferId: created.id,
  });
  logTransferCompleted(created);
  return created;
}

export function findTransferById(id: string): Transfer | undefined {
  return transfersById.get(normalizeId(id))?.transfer;
}

/** Só concluídas: createdAt decrescente e, em empate, insertionOrder decrescente (BR3.1). */
export function listTransfers(): readonly Transfer[] {
  return [...transfers]
    .sort((a, b) => {
      if (a.transfer.createdAt !== b.transfer.createdAt) {
        return a.transfer.createdAt < b.transfer.createdAt ? 1 : -1;
      }
      return b.insertionOrder - a.insertionOrder;
    })
    .map((stored) => stored.transfer);
}
