// Estado da conta da sessão na tela: " (encerrada)" no rótulo e as opções do menu.
// Funções puras: sem página e sem rede.

export function isClosed(account) {
  return account?.status === "closed";
}

export function displayLabel(label, account) {
  return isClosed(account) ? `${label} (encerrada)` : label;
}

const ACTIVE_MENU = ["balance", "transfer", "history", "close", "end"];
const CLOSED_MENU = ["balance", "history", "end"];

// FR7.3: opções do menu da sessão. Conta encerrada só consulta saldo e extrato e sai.
export function sessionMenu(account) {
  return isClosed(account) ? [...CLOSED_MENU] : [...ACTIVE_MENU];
}
