import { randomUUID } from "node:crypto";
import { DomainError } from "../http/shared.js";
import { AGENCY, type Account } from "../models/account.js";
import { addAccount, drawFreeAccountNumber } from "./account-service.js";
import { hashPassword } from "./password-hasher.js";

const MAX_HOLDER_NAME_LENGTH = 100;
const PASSWORD_PATTERN = /^[A-Za-z0-9]{14}$/;

export interface CreateAccountInput {
  readonly holderName: string;
  readonly initialBalanceCents: number;
  readonly password: string;
  readonly passwordConfirmation: string;
}

/** Data de hoje no fuso do servidor, AAAA-MM-DD (A2). */
function todayInServerZone(now: Date): string {
  const year = String(now.getFullYear()).padStart(4, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Cria e guarda uma conta (FR2.2 a FR2.6). A ordem das verificações segue D8:
 * nome, saldo, formato da senha e confirmação. O único `await` é o do hash;
 * depois dele, o sorteio do número e a gravação ficam num bloco síncrono, sem
 * `await`, para que nada entre os dois (reliability-design). Numa recusa,
 * nada é guardado.
 */
export async function createAccount(
  input: CreateAccountInput,
): Promise<Account> {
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
  if (!PASSWORD_PATTERN.test(input.password)) {
    throw new DomainError(
      "INVALID_PASSWORD",
      "A senha precisa ter exatamente 14 letras ou números.",
    );
  }
  if (input.passwordConfirmation !== input.password) {
    throw new DomainError(
      "PASSWORD_MISMATCH",
      "A confirmação da senha é diferente da senha.",
    );
  }
  const passwordHash = await hashPassword(input.password);
  // Daqui até o fim da função não há `await`.
  const now = new Date();
  const account: Account = {
    id: randomUUID(),
    accountNumber: drawFreeAccountNumber(),
    agency: AGENCY,
    holderName,
    // Somar 0 troca -0 por 0, para nunca guardar -0.
    balanceCents: balance + 0,
    openedOn: todayInServerZone(now),
    createdAt: now.toISOString(),
    status: "active",
    closedAt: null,
  };
  addAccount(account, passwordHash);
  return account;
}
