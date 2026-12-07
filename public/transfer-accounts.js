// Opções da caixa de destino: a conta de origem não pode ser o destino (FR5.1).
// Função pura, sem página e sem rede.

export function destinationAccounts(accounts, fromAccountId) {
  if (fromAccountId === undefined || fromAccountId === null) {
    return [...accounts];
  }
  if (fromAccountId === "") return [...accounts];
  return accounts.filter((account) => account.id !== fromAccountId);
}
