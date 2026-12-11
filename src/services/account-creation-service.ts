import { randomUUID } from "node:crypto";
import { DomainError } from "../http/shared.js";
import { AGENCY, type Account } from "../models/account.js";
import { addAccount, drawFreeAccountNumber } from "./account-service.js";
import { hasForbiddenCharacters } from "./holder-name-policy.js";
import { hashPassword } from "./password-hasher.js";
import {
  isValidRegistrationPassword,
  normalizePassword,
} from "./password-policy.js";

const MAX_HOLDER_NAME_LENGTH = 100;
const INVALID_PASSWORD_MESSAGE =
  "A senha precisa ter de 12 a 64 caracteres e pelo menos um símbolo de pontuação, como ! ? . , @ ou #.";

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
  // No texto original: o `trim` removeria esses caracteres das pontas (FR4.1).
  if (hasForbiddenCharacters(input.holderName)) {
    throw new DomainError(
      "VALIDATION_ERROR",
      "O campo holderName não pode ter caracteres de controle, como quebra de linha ou tabulação.",
    );
  }
  const balance = input.initialBalanceCents;
  if (!Number.isSafeInteger(balance) || balance < 0) {
    throw new DomainError(
      "INVALID_AMOUNT",
      "O campo initialBalanceCents precisa ser um inteiro de 0 até 9007199254740991.",
    );
  }
  const password = normalizePassword(input.password);
  const confirmation = normalizePassword(input.passwordConfirmation);
  if (!isValidRegistrationPassword(password)) {
    throw new DomainError("INVALID_PASSWORD", INVALID_PASSWORD_MESSAGE);
  }
  if (confirmation !== password) {
    throw new DomainError(
      "PASSWORD_MISMATCH",
      "A confirmação da senha é diferente da senha.",
    );
  }
  const passwordHash = await hashPassword(password);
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
