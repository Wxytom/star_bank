import { randomUUID } from "node:crypto";
import { DomainError } from "../errors/domain-error.js";
import type { Account } from "../models/account.js";
import type { IdempotencyRecord } from "../models/idempotency-record.js";
import type { StoredTransfer, Transfer } from "../models/transfer.js";
import {
  credit,
  debit,
  findAccountById,
  findAccountByNumber,
} from "./account-service.js";
import { logTransferCompleted } from "./logger.js";
import { normalizeId } from "./uuid.js";

export interface TransferInput {
  readonly idempotencyKey: string;
  readonly fromAccountId: string; // sempre o da sessão, nunca vindo do cliente
  readonly toAccountNumber: string;
  readonly amountCents: number;
}

/** Titular de um destino ativo (D4): só nome, agência e número. */
export interface Counterparty {
  readonly holderName: string;
  readonly agency: string;
  readonly accountNumber: string;
}

/** Transferência vista pela conta da sessão (D6). */
export interface TransferView {
  readonly id: string;
  readonly direction: "sent" | "received";
  readonly amountCents: number;
  readonly createdAt: string;
  readonly counterparty: Counterparty;
}

const MAX_BALANCE = BigInt(Number.MAX_SAFE_INTEGER);
const ACCOUNT_NUMBER_PATTERN = /^[0-9]{8}$/;

const SESSION_ACCOUNT_CLOSED_MESSAGE =
  "A conta da sessão está encerrada. Ela só consulta saldo e extrato.";

// Estado em memória: transferências na ordem de inserção e chaves já usadas.
const transfers: StoredTransfer[] = [];
const transfersById = new Map<string, StoredTransfer>();
// Chave do mapa: UUID da conta de origem e a Idempotency-Key (A8). O UUID não tem ":".
const idempotencyRecords = new Map<string, IdempotencyRecord>();
let lastInsertionOrder = 0;

/** Zera transferências e chaves (início da aplicação e testes). */
export function resetTransferStore(): void {
  transfers.length = 0;
  transfersById.clear();
  idempotencyRecords.clear();
  lastInsertionOrder = 0;
}

function requireAccount(id: string): Account {
  const account = findAccountById(id);
  if (!account) {
    // A sessão sempre aponta para uma conta que existe; chegar aqui é erro interno.
    throw new Error("Conta da sessão não encontrada.");
  }
  return account;
}

function toCounterparty(account: Account): Counterparty {
  return {
    holderName: account.holderName,
    agency: account.agency,
    accountNumber: account.accountNumber,
  };
}

function destinationUnavailable(): DomainError {
  return new DomainError(
    "DESTINATION_UNAVAILABLE",
    "Conta de destino indisponível.",
  );
}

function invalidAccountNumber(): DomainError {
  return new DomainError(
    "INVALID_ACCOUNT_NUMBER",
    "Informe o número da conta com 8 dígitos.",
  );
}

function sameAccount(): DomainError {
  return new DomainError(
    "SAME_ACCOUNT",
    "A conta de destino deve ser diferente da origem.",
  );
}

/**
 * Busca do titular do destino para a revisão (D4). Só leitura: não reserva nada.
 * Número inexistente e conta encerrada dão a mesma resposta (FR6.3).
 */
export function findDestination(
  fromAccountId: string,
  accountNumber: string,
): Counterparty {
  const from = requireAccount(fromAccountId);
  if (from.status === "closed") {
    throw new DomainError("ACCOUNT_CLOSED", SESSION_ACCOUNT_CLOSED_MESSAGE);
  }
  if (!ACCOUNT_NUMBER_PATTERN.test(accountNumber)) {
    throw invalidAccountNumber();
  }
  if (accountNumber === from.accountNumber) {
    throw sameAccount();
  }
  const to = findAccountByNumber(accountNumber);
  if (!to || to.status === "closed") {
    throw destinationUnavailable();
  }
  return toCounterparty(to);
}

/**
 * Passos 2 e 3 a 10 de D5 numa única função síncrona, sem await (FR6.5).
 * Todas as verificações acontecem antes de qualquer gravação.
 */
export function transfer(input: TransferInput): Transfer {
  const fromId = normalizeId(input.fromAccountId);
  // Passo 2: chave já usada por esta conta de origem (A8).
  const recordKey = `${fromId}:${input.idempotencyKey}`;
  const record = idempotencyRecords.get(recordKey);
  if (record) {
    const same =
      record.toAccountNumber === input.toAccountNumber &&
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

  // Passos 3 a 9, em ordem.
  const from = requireAccount(fromId);
  if (from.status === "closed") {
    throw new DomainError("ACCOUNT_CLOSED", SESSION_ACCOUNT_CLOSED_MESSAGE);
  }
  if (!ACCOUNT_NUMBER_PATTERN.test(input.toAccountNumber)) {
    throw invalidAccountNumber();
  }
  const to = findAccountByNumber(input.toAccountNumber);
  if (!to || to.status === "closed") {
    throw destinationUnavailable();
  }
  if (normalizeId(to.id) === fromId) {
    throw sameAccount();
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

  // Passo 10: operação atômica. Nenhuma verificação pode mais falhar.
  const toId = normalizeId(to.id);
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
  idempotencyRecords.set(recordKey, {
    key: input.idempotencyKey,
    fromAccountId: fromId,
    toAccountNumber: to.accountNumber,
    amountCents: amount,
    transferId: created.id,
  });
  logTransferCompleted(created);
  return created;
}

/** A transferência vista pela conta indicada, com a outra parte pelo nome e número (D6). */
export function toTransferView(
  item: Transfer,
  viewerAccountId: string,
): TransferView {
  const viewerId = normalizeId(viewerAccountId);
  const sent = item.fromAccountId === viewerId;
  const otherId = sent ? item.toAccountId : item.fromAccountId;
  return {
    id: item.id,
    direction: sent ? "sent" : "received",
    amountCents: item.amountCents,
    createdAt: item.createdAt,
    counterparty: toCounterparty(requireAccount(otherId)),
  };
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
