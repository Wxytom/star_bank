import type { Account } from "../models/account.js";
import { SEED_ACCOUNTS } from "../models/seed-accounts.js";
import { normalizeId } from "./uuid.js";

export { isUuid } from "./uuid.js";

// Mapa em memória indexado pelo UUID em minúsculas (busca direta).
const accounts = new Map<string, Account>();

/** Recarrega só as contas de exemplo (início da aplicação e testes). */
export function resetAccountStore(): void {
  accounts.clear();
  for (const seed of SEED_ACCOUNTS) {
    accounts.set(normalizeId(seed.id), { ...seed });
  }
}

resetAccountStore();

export function findAccountById(id: string): Account | undefined {
  return accounts.get(normalizeId(id));
}

/** Ordenadas por createdAt crescente e, em empate, pelo id em minúsculas crescente (BR1.2). */
export function listAccounts(): readonly Account[] {
  return [...accounts.values()].sort((a, b) => {
    if (a.createdAt !== b.createdAt) {
      return a.createdAt < b.createdAt ? -1 : 1;
    }
    const idA = normalizeId(a.id);
    const idB = normalizeId(b.id);
    if (idA === idB) return 0;
    return idA < idB ? -1 : 1;
  });
}

/** Só guarda a conta já criada e validada por U2 (contrato C4). */
export function addAccount(
  account: Omit<Account, "status" | "closedAt"> &
    Partial<Pick<Account, "status" | "closedAt">>,
): void {
  accounts.set(normalizeId(account.id), {
    ...account,
    status: account.status ?? "active",
    closedAt: account.closedAt ?? null,
  });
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

/** Marca a conta como encerrada; só o serviço de encerramento chama (FR2.5). */
export function markClosed(id: string, closedAt: string): Account | undefined {
  const account = findAccountById(id);
  if (!account) return undefined;
  const closed: Account = { ...account, status: "closed", closedAt };
  accounts.set(normalizeId(id), closed);
  return closed;
}

export function credit(id: string, amountCents: number): void {
  const account = findAccountById(id);
  if (!account) return;
  accounts.set(normalizeId(id), {
    ...account,
    balanceCents: account.balanceCents + amountCents,
  });
}
