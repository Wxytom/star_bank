import { DomainError } from "../errors/domain-error.js";
import type { Account } from "../models/account.js";
import { findAccountByNumber, getPasswordHash } from "./account-service.js";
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
const PASSWORD_PATTERN = /^[A-Za-z0-9]{14}$/;
// Texto fixo de 14 caracteres para a verificação simulada de um formato inválido:
// a senha enviada pode ter qualquer tamanho até o limite do corpo (security-design, seção 1).
const FIXED_DUMMY_PASSWORD = "A1b2C3d4E5f6G7";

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
  // Sem a inicialização, isto lança um erro interno e nada é gerado aqui.
  const dummyHash = getDummyHash();

  if (
    !ACCOUNT_NUMBER_PATTERN.test(accountNumber) ||
    !PASSWORD_PATTERN.test(password)
  ) {
    await verifier(dummyHash, FIXED_DUMMY_PASSWORD);
    throw invalidCredentials();
  }
  const account = findAccountByNumber(accountNumber);
  const realHash = account ? getPasswordHash(account.id) : undefined;
  if (!account || realHash === undefined) {
    await verifier(dummyHash, password);
    throw invalidCredentials();
  }
  if (!(await verifier(realHash, password))) {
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
  return { account, sessionId };
}
