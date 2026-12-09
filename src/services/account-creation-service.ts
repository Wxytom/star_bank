import { randomUUID } from "node:crypto";
import { DomainError } from "../http/shared.js";
import type { Account } from "../models/account.js";
import { addAccount } from "./account-service.js";

const MAX_HOLDER_NAME_LENGTH = 100;

export interface CreateAccountInput {
  readonly holderName: string;
  readonly initialBalanceCents: number;
}

/**
 * Cria e guarda uma conta (BR1.3 a BR1.7). Síncrona, sem await: nada entre a
 * validação e addAccount cede a vez a outro pedido. A ordem das verificações
 * segue C2: nome e, depois, saldo inicial. Em qualquer recusa, nada é guardado.
 */
export function createAccount(input: CreateAccountInput): Account {
  const holderName = input.holderName.trim();
  if (holderName.length === 0 || holderName.length > MAX_HOLDER_NAME_LENGTH) {
    throw new DomainError(
      "VALIDATION_ERROR",
      `O campo holderName não pode ficar vazio nem ter mais de ${MAX_HOLDER_NAME_LENGTH} caracteres.`,
    );
  }

  const balance = input.initialBalanceCents;
  if (!Number.isSafeInteger(balance) || balance < 0) {
    throw new DomainError(
      "INVALID_AMOUNT",
      "O campo initialBalanceCents precisa ser um inteiro de 0 até 9007199254740991.",
    );
  }

  const account: Account = {
    id: randomUUID(),
    holderName,
    // Somar 0 troca -0 por 0, para nunca guardar -0.
    balanceCents: balance + 0,
    createdAt: new Date().toISOString(),
    status: "active",
    closedAt: null,
  };
  addAccount(account);
  return account;
}
