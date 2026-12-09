// Opções da caixa de destino: a conta de origem não pode ser o destino (FR5.1).
// Função pura, sem página e sem rede.

// FR6.3: destino só com contas ativas diferentes da origem (a da sessão).
export function transferDestinations(accounts, originId) {
  return accounts.filter(
    (account) => account.status !== "closed" && account.id !== originId,
  );
}

export function destinationAccounts(accounts, fromAccountId) {
  if (fromAccountId === undefined || fromAccountId === null) {
    return [...accounts];
  }
  if (fromAccountId === "") return [...accounts];
  return accounts.filter((account) => account.id !== fromAccountId);
}
