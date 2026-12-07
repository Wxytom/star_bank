// Rótulos de conta para a tela: nome do titular, sem mostrar o id.
// Função pura: sem página e sem rede.

/**
 * NFR8: devolve um Map de id para rótulo. Titulares com nome único ficam só
 * com o nome; quando dois ou mais têm o mesmo nome, o rótulo ganha
 * "Conta 1", "Conta 2"... na ordem da lista recebida.
 */
export function accountLabels(accounts) {
  const totals = new Map();
  for (const account of accounts) {
    totals.set(account.holderName, (totals.get(account.holderName) ?? 0) + 1);
  }

  const seen = new Map();
  const labels = new Map();
  for (const account of accounts) {
    if (totals.get(account.holderName) === 1) {
      labels.set(account.id, account.holderName);
    } else {
      const position = (seen.get(account.holderName) ?? 0) + 1;
      seen.set(account.holderName, position);
      labels.set(account.id, `${account.holderName} — Conta ${position}`);
    }
  }
  return labels;
}
