import { DomainError } from "../errors/domain-error.js";
import type { Transfer } from "../models/transfer.js";
import { findAccountById } from "./account-service.js";
import { findTransferById, listTransfers } from "./transfer-service.js";

/** Consulta uma transferência pelo id (já validado e em minúsculas). */
export function getTransfer(id: string): Transfer {
  const found = findTransferById(id);
  if (!found) {
    throw new DomainError(
      "TRANSFER_NOT_FOUND",
      "Transferência não encontrada.",
    );
  }
  return found;
}

/** Histórico de uma conta (enviadas e recebidas), na ordem de listTransfers. */
export function listAccountTransfers(accountId: string): readonly Transfer[] {
  if (!findAccountById(accountId)) {
    throw new DomainError("ACCOUNT_NOT_FOUND", "Conta não encontrada.");
  }
  return listTransfers().filter(
    (item) =>
      item.fromAccountId === accountId || item.toAccountId === accountId,
  );
}
