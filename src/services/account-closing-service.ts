import { DomainError } from "../errors/domain-error.js";
import type { Account } from "../models/account.js";
import { findAccountById, markClosed } from "./account-service.js";

/**
 * Encerra a conta da sessão (FR7.3). Síncrona, sem await: a verificação do
 * saldo e a marcação acontecem sem que outro pedido possa entrar no meio. Os
 * logs de recusa levam só o `code` (NFR5); o encerramento com sucesso não loga.
 */
export function closeAccount(accountId: string): Account {
  const account = findAccountById(accountId);
  if (!account) {
    // A sessão sempre aponta para uma conta que existe.
    throw new Error("Conta da sessão não encontrada.");
  }
  if (account.status === "closed") {
    console.warn("Encerramento recusado", { code: "ACCOUNT_ALREADY_CLOSED" });
    throw new DomainError(
      "ACCOUNT_ALREADY_CLOSED",
      "Esta conta já está encerrada.",
    );
  }
  if (account.balanceCents !== 0) {
    console.warn("Encerramento recusado", { code: "BALANCE_NOT_ZERO" });
    throw new DomainError(
      "BALANCE_NOT_ZERO",
      "A conta só pode ser encerrada com saldo zero. Transfira o saldo antes de encerrar.",
    );
  }
  const closed = markClosed(account.id, new Date().toISOString());
  if (!closed) {
    throw new Error("Conta sumiu durante o encerramento");
  }
  return closed;
}
