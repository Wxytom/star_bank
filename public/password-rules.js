// Regra da senha do cadastro na interface (FR1.8): de 12 a 64 caracteres, contados por
// ponto de código depois da normalização NFC, com pelo menos um símbolo ASCII e sem
// caracteres de controle, U+2028 nem U+2029. A confirmação é comparada depois de NFC.
// É uma regra específica deste projeto, não um padrão do mercado.
// Função pura: sem página e sem rede. A mesma regra está em src/services/password-policy.ts;
// o servidor confere de novo, e esta checagem só evita um envio inútil.

const MIN_LENGTH = 12;
const MAX_LENGTH = 64;
// Os 32 símbolos ASCII de U+0021 a U+007E que não são letra nem número.
const ASCII_SYMBOL = /[!-/:-@[-`{-~]/;
const FORBIDDEN_CHARACTERS = /[\p{Cc}\u2028\u2029]/u;

export function normalizePassword(password) {
  return password.normalize("NFC");
}

export function isValidPassword(password) {
  if (typeof password !== "string") return false;
  const normalized = normalizePassword(password);
  const length = [...normalized].length;
  return (
    length >= MIN_LENGTH &&
    length <= MAX_LENGTH &&
    ASCII_SYMBOL.test(normalized) &&
    !FORBIDDEN_CHARACTERS.test(normalized)
  );
}

/**
 * Devolve "INVALID_PASSWORD" quando a senha foge da regra, "PASSWORD_MISMATCH"
 * quando a confirmação é diferente (as duas depois de NFC), ou null quando está tudo certo.
 * Maiúsculas e minúsculas fazem diferença.
 */
export function passwordProblem(password, confirmation) {
  if (!isValidPassword(password)) return "INVALID_PASSWORD";
  if (
    typeof confirmation !== "string" ||
    normalizePassword(confirmation) !== normalizePassword(password)
  ) {
    return "PASSWORD_MISMATCH";
  }
  return null;
}
