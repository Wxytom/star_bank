export type ErrorCode =
  | "INVALID_JSON"
  | "VALIDATION_ERROR"
  | "IDEMPOTENCY_KEY_REQUIRED"
  | "INVALID_ID"
  | "INVALID_AMOUNT"
  | "ACCOUNT_NOT_FOUND"
  | "TRANSFER_NOT_FOUND"
  | "NOT_FOUND"
  | "IDEMPOTENCY_KEY_CONFLICT"
  | "SAME_ACCOUNT"
  | "INSUFFICIENT_BALANCE"
  | "BALANCE_LIMIT_EXCEEDED"
  | "INTERNAL_ERROR";

/** Tabela de código para status HTTP (contrato C1). */
export const HTTP_STATUS_BY_CODE: Readonly<Record<ErrorCode, number>> = {
  INVALID_JSON: 400,
  VALIDATION_ERROR: 400,
  IDEMPOTENCY_KEY_REQUIRED: 400,
  INVALID_ID: 400,
  INVALID_AMOUNT: 400,
  ACCOUNT_NOT_FOUND: 404,
  TRANSFER_NOT_FOUND: 404,
  NOT_FOUND: 404,
  IDEMPOTENCY_KEY_CONFLICT: 409,
  SAME_ACCOUNT: 422,
  INSUFFICIENT_BALANCE: 422,
  BALANCE_LIMIT_EXCEEDED: 422,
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
