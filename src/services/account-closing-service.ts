import { DomainError } from "../errors/domain-error.js";
import type { Account } from "../models/account.js";
import { findAccountById, markClosed } from "./account-service.js";
import { isUuid } from "./uuid.js";

/**
 * Encerra a conta (FR2.1 a FR2.5). Síncrona, sem await: a verificação do saldo
 * e a marcação acontecem sem que outro pedido possa entrar no meio. A ordem
 * das verificações segue FR2.4.
 */
export function closeAccount(id: string): Account {
  if (!isUuid(id)) {
    console.warn("Encerramento recusado", { code: "INVALID_ID" });
    throw new DomainError("INVALID_ID", "O id informado não é um UUID válido.");
  }
  const account = findAccountById(id);
  if (!account) {
    console.warn("Encerramento recusado", { code: "ACCOUNT_NOT_FOUND", id });
    throw new DomainError("ACCOUNT_NOT_FOUND", "Conta não encontrada.");
  }
  if (account.status === "closed") {
    console.warn("Encerramento recusado", {
      code: "ACCOUNT_ALREADY_CLOSED",
      id: account.id,
    });
    throw new DomainError(
      "ACCOUNT_ALREADY_CLOSED",
      "Esta conta já está encerrada.",
    );
  }
  if (account.balanceCents !== 0) {
    console.warn("Encerramento recusado", {
      code: "BALANCE_NOT_ZERO",
      id: account.id,
    });
    throw new DomainError(
      "BALANCE_NOT_ZERO",
      "A conta só pode ser encerrada com saldo zero. Transfira o saldo antes de encerrar.",
    );
  }
  const closed = markClosed(account.id, new Date().toISOString());
  if (!closed) {
    throw new Error("Conta sumiu durante o encerramento");
  }
  console.log("Conta encerrada", { id: closed.id });
  return closed;
}
