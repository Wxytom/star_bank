export interface Account {
  readonly id: string; // UUID
  readonly holderName: string;
  readonly balanceCents: number; // inteiro, 0 a Number.MAX_SAFE_INTEGER
  readonly createdAt: string; // ISO 8601 em UTC
}
