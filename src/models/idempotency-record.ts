export interface IdempotencyRecord {
  readonly key: string;
  readonly fromAccountId: string; // em minúsculas
  readonly toAccountNumber: string; // 8 dígitos
  readonly amountCents: number;
  readonly transferId: string;
}
