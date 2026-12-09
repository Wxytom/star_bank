// Estado das contas na tela: só ativas nas caixas de transferência e
// " (encerrada)" no rótulo das encerradas. Funções puras: sem página e sem rede.

export function isClosed(account) {
  return account?.status === "closed";
}

export function activeAccounts(accounts) {
  return accounts.filter((account) => !isClosed(account));
}

export function displayLabel(label, account) {
  return isClosed(account) ? `${label} (encerrada)` : label;
}

const ACTIVE_MENU = [
  "balance",
  "transfer",
  "history",
  "create",
  "close",
  "end",
];
const CLOSED_MENU = ["balance", "history", "end"];

// FR6.2: opções do menu da sessão. Conta encerrada só consulta saldo, extrato
// e encerra a sessão.
export function sessionMenu(account) {
  return isClosed(account) ? [...CLOSED_MENU] : [...ACTIVE_MENU];
}

// FR5.6: sem conta ativa, a tela de encerramento mostra o estado vazio.
export function closeScreenState(accounts) {
  return { empty: activeAccounts(accounts).length === 0 };
}
