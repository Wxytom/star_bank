export interface IdempotencyRecord {
  readonly key: string;
  readonly fromAccountId: string; // em minúsculas
  readonly toAccountId: string; // em minúsculas
  readonly amountCents: number;
  readonly transferId: string;
}
