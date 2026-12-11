// Regra da senha na interface (FR2.4): exatamente 14 letras A-Z, a-z ou dígitos 0-9,
// e a confirmação igual à senha. Função pura: sem página e sem rede.
// O servidor confere de novo; esta checagem só evita um envio inútil.

const PASSWORD_PATTERN = /^[A-Za-z0-9]{14}$/;

export function isValidPassword(password) {
  return typeof password === "string" && PASSWORD_PATTERN.test(password);
}

/**
 * Devolve "INVALID_PASSWORD" quando a senha foge do formato, "PASSWORD_MISMATCH"
 * quando a confirmação é diferente, ou null quando está tudo certo.
 * Maiúsculas e minúsculas fazem diferença.
 */
export function passwordProblem(password, confirmation) {
  if (!isValidPassword(password)) return "INVALID_PASSWORD";
  if (confirmation !== password) return "PASSWORD_MISMATCH";
  return null;
}
