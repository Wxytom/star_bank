import {
  DomainError,
  TooManyLoginAttemptsError,
} from "../errors/domain-error.js";
import type { Account } from "../models/account.js";
import { findAccountByNumber, getPasswordHash } from "./account-service.js";
import {
  reserveLoginAttempt,
  settleLoginAttempt,
  type Outcome,
} from "./login-throttle.js";
import { normalizePassword } from "./password-policy.js";
import { getDummyHash, verifyPassword } from "./password-hasher.js";
import {
  createSession,
  deleteSession,
  deleteSessionOfAccount,
  revalidate,
} from "./session-service.js";

export type PasswordVerifier = (
  passwordHash: string,
  password: string,
) => Promise<boolean>;

const ACCOUNT_NUMBER_PATTERN = /^[0-9]{8}$/;

let verifier: PasswordVerifier = verifyPassword;

/** Troca o verificador de senha (só testes, para contar chamadas). Sem argumento, restaura. */
export function setPasswordVerifier(custom?: PasswordVerifier): void {
  verifier = custom ?? verifyPassword;
}

export interface LoginResult {
  readonly account: Account;
  readonly sessionId: string;
}

/** Única fonte da resposta 401 do login: o corpo é idêntico nos três casos (D3, NFR4). */
function invalidCredentials(): DomainError {
  return new DomainError(
    "INVALID_CREDENTIALS",
    "Número da conta ou senha inválidos.",
  );
}

/**
 * Login (D3, D2). Os três casos de falha chamam `verifier` uma vez: hash
 * simulado para formato inválido e número inexistente, hash real para senha
 * errada. Só depois do `await` vem o bloco síncrono que troca as sessões.
 * Conta encerrada entra (FR3.4).
 */
export async function login(
  accountNumber: string,
  password: string,
  cookieSessionId?: string,
): Promise<LoginResult> {
  // O limite vem antes de tudo: nada de conta, hash ou sessão numa recusa (FR3.3).
  const reservation = reserveLoginAttempt(accountNumber);
  if (reservation.blocked) {
    throw new TooManyLoginAttemptsError(reservation.retryAfterSeconds);
  }
  // Qualquer exceção que não seja um 401 desfaz a reserva.
  let outcome: Outcome = "error";
  try {
    // Sem a inicialização, isto lança um erro interno e nada é gerado aqui.
    const dummyHash = getDummyHash();
    // O login não aplica regra de composição: qualquer texto é verificado.
    const normalized = normalizePassword(password);

    const account = ACCOUNT_NUMBER_PATTERN.test(accountNumber)
      ? findAccountByNumber(accountNumber)
      : undefined;
    const realHash = account ? getPasswordHash(account.id) : undefined;
    if (!account || realHash === undefined) {
      await verifier(dummyHash, normalized);
      outcome = "failure";
      throw invalidCredentials();
    }
    if (!(await verifier(realHash, normalized))) {
      outcome = "failure";
      throw invalidCredentials();
    }

    // Bloco síncrono, sem `await` (security-design, seção 2).
    if (
      cookieSessionId !== undefined &&
      revalidate(cookieSessionId) !== undefined
    ) {
      deleteSession(cookieSessionId);
    }
    deleteSessionOfAccount(account.id);
    const sessionId = createSession(account.id);
    outcome = "success";
    return { account, sessionId };
  } finally {
    settleLoginAttempt(reservation.ticket, outcome);
  }
}
