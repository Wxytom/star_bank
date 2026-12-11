export type ErrorCode =
  | "INVALID_JSON"
  | "VALIDATION_ERROR"
  | "IDEMPOTENCY_KEY_REQUIRED"
  | "INVALID_ID"
  | "INVALID_AMOUNT"
  | "INVALID_PASSWORD"
  | "PASSWORD_MISMATCH"
  | "INVALID_ACCOUNT_NUMBER"
  | "UNAUTHENTICATED"
  | "INVALID_CREDENTIALS"
  | "TOO_MANY_LOGIN_ATTEMPTS"
  | "DESTINATION_UNAVAILABLE"
  | "TRANSFER_NOT_FOUND"
  | "NOT_FOUND"
  | "IDEMPOTENCY_KEY_CONFLICT"
  | "SAME_ACCOUNT"
  | "INSUFFICIENT_BALANCE"
  | "BALANCE_LIMIT_EXCEEDED"
  | "BALANCE_NOT_ZERO"
  | "ACCOUNT_ALREADY_CLOSED"
  | "ACCOUNT_CLOSED"
  | "INTERNAL_ERROR";

/** Tabela de código para status HTTP (contrato C1, D7). */
export const HTTP_STATUS_BY_CODE: Readonly<Record<ErrorCode, number>> = {
  INVALID_JSON: 400,
  VALIDATION_ERROR: 400,
  IDEMPOTENCY_KEY_REQUIRED: 400,
  INVALID_ID: 400,
  INVALID_AMOUNT: 400,
  INVALID_PASSWORD: 400,
  PASSWORD_MISMATCH: 400,
  INVALID_ACCOUNT_NUMBER: 400,
  UNAUTHENTICATED: 401,
  INVALID_CREDENTIALS: 401,
  TOO_MANY_LOGIN_ATTEMPTS: 429,
  DESTINATION_UNAVAILABLE: 404,
  TRANSFER_NOT_FOUND: 404,
  NOT_FOUND: 404,
  IDEMPOTENCY_KEY_CONFLICT: 409,
  SAME_ACCOUNT: 422,
  INSUFFICIENT_BALANCE: 422,
  BALANCE_LIMIT_EXCEEDED: 422,
  BALANCE_NOT_ZERO: 422,
  ACCOUNT_ALREADY_CLOSED: 409,
  ACCOUNT_CLOSED: 422,
  INTERNAL_ERROR: 500,
};

export class DomainError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "DomainError";
  }
}

/** Limite temporário de tentativas de login (FR3.7): vira 429 com `Retry-After`. */
export class TooManyLoginAttemptsError extends DomainError {
  constructor(readonly retryAfterSeconds: number) {
    super(
      "TOO_MANY_LOGIN_ATTEMPTS",
      "Muitas tentativas de entrar. Aguarde alguns minutos e tente de novo.",
    );
    this.name = "TooManyLoginAttemptsError";
  }
}
