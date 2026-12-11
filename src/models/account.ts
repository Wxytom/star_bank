export type AccountStatus = "active" | "closed";

/** Agência única e fixa da simulação (FR2.6). */
export const AGENCY = "000-1";

export interface Account {
  readonly id: string; // UUID interno; nunca sai na resposta da API (A12)
  readonly accountNumber: string; // 8 dígitos, texto (FR2.5, A1)
  readonly agency: string; // sempre "000-1" (FR2.6)
  readonly holderName: string;
  readonly balanceCents: number; // inteiro, 0 a Number.MAX_SAFE_INTEGER
  readonly openedOn: string; // AAAA-MM-DD no fuso do servidor (A2)
  readonly createdAt: string; // ISO 8601 em UTC
  readonly status: AccountStatus;
  readonly closedAt: string | null; // ISO 8601 em UTC; null enquanto ativa
}
