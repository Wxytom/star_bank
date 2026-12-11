// Número da conta de destino (FR6.2): 8 dígitos, texto, pode começar com zero.
// Funções puras, sem página e sem rede. A existência do destino quem confere é o servidor.

const ACCOUNT_NUMBER_PATTERN = /^[0-9]{8}$/;

/** Tira os espaços das pontas do que a pessoa digitou. */
export function cleanAccountNumber(text) {
  return typeof text === "string" ? text.trim() : "";
}

export function isAccountNumber(text) {
  return ACCOUNT_NUMBER_PATTERN.test(text);
}
