export interface Transfer {
  readonly id: string; // UUID
  readonly fromAccountId: string; // UUID
  readonly toAccountId: string; // UUID
  readonly amountCents: number; // inteiro, 1 a Number.MAX_SAFE_INTEGER
  readonly createdAt: string; // ISO 8601 em UTC
}

/** Registro interno: insertionOrder nunca sai na resposta da API. */
export interface StoredTransfer {
  readonly transfer: Transfer;
  readonly insertionOrder: number;
}
