import { randomInt } from "node:crypto";
import type { Account } from "../models/account.js";
import { normalizeId } from "./uuid.js";

export { isUuid } from "./uuid.js";

/** Resposta pública de uma conta (D6): sem UUID, senha nem hash. */
export interface AccountView {
  readonly accountNumber: string;
  readonly agency: string;
  readonly holderName: string;
  readonly balanceCents: number;
  readonly openedOn: string;
  readonly status: "active" | "closed";
  readonly closedAt: string | null;
}

const MAX_NUMBER_DRAWS = 1000;
const ACCOUNT_NUMBER_LIMIT = 100_000_000;

// Estado em memória (FR1.2): a aplicação começa vazia (FR1.1).
const accounts = new Map<string, Account>(); // chave: UUID em minúsculas
const idByNumber = new Map<string, string>(); // número da conta para UUID
// Hashes ficam fora do objeto da conta, para nenhuma conversão levá-los junto.
const passwordHashes = new Map<string, string>();

function drawRandomNumber(): string {
  return String(randomInt(0, ACCOUNT_NUMBER_LIMIT)).padStart(8, "0");
}

let numberDrawer: () => string = drawRandomNumber;

/** Troca o sorteador do número da conta (só testes). Sem argumento, restaura o padrão. */
export function setAccountNumberDrawer(drawer?: () => string): void {
  numberDrawer = drawer ?? drawRandomNumber;
}

/** Esvazia contas, índice e hashes (início da aplicação e testes). */
export function resetAccountStore(): void {
  accounts.clear();
  idByNumber.clear();
  passwordHashes.clear();
}

export function findAccountById(id: string): Account | undefined {
  return accounts.get(normalizeId(id));
}

export function findAccountByNumber(
  accountNumber: string,
): Account | undefined {
  const id = idByNumber.get(accountNumber);
  return id === undefined ? undefined : accounts.get(id);
}

/**
 * Sorteia um número de 8 dígitos ainda livre. Sorteia de novo em colisão e
 * desiste depois de 1000 tentativas com erro interno (FR2.5, scalability-design).
 */
export function drawFreeAccountNumber(): string {
  for (let attempt = 0; attempt < MAX_NUMBER_DRAWS; attempt += 1) {
    const candidate = numberDrawer();
    if (!idByNumber.has(candidate)) return candidate;
  }
  throw new Error("Não foi possível sortear um número de conta livre.");
}

/** Guarda a conta já validada, o índice por número e o hash da senha. */
export function addAccount(account: Account, passwordHash: string): void {
  const id = normalizeId(account.id);
  accounts.set(id, { ...account });
  idByNumber.set(account.accountNumber, id);
  passwordHashes.set(id, passwordHash);
}

/** Hash guardado no cadastro; só o login chama. */
export function getPasswordHash(id: string): string | undefined {
  return passwordHashes.get(normalizeId(id));
}

export function toAccountView(account: Account): AccountView {
  return {
    accountNumber: account.accountNumber,
    agency: account.agency,
    holderName: account.holderName,
    balanceCents: account.balanceCents,
    openedOn: account.openedOn,
    status: account.status,
    closedAt: account.closedAt,
  };
}

// Helpers internos: usados só pelo serviço de transferências, que já fez
// todas as verificações antes de chamá-los (BR2.12, NFR4.5).
export function debit(id: string, amountCents: number): void {
  const account = findAccountById(id);
  if (!account) return;
  accounts.set(normalizeId(id), {
    ...account,
    balanceCents: account.balanceCents - amountCents,
  });
}

export function credit(id: string, amountCents: number): void {
  const account = findAccountById(id);
  if (!account) return;
  accounts.set(normalizeId(id), {
    ...account,
    balanceCents: account.balanceCents + amountCents,
  });
}

/** Marca a conta como encerrada; só o serviço de encerramento chama (FR2.5). */
export function markClosed(id: string, closedAt: string): Account | undefined {
  const account = findAccountById(id);
  if (!account) return undefined;
  const closed: Account = { ...account, status: "closed", closedAt };
  accounts.set(normalizeId(id), closed);
  return closed;
}
