// Regra de senha do cadastro (FR1). Vale só no cadastro: o login não aplica
// regra de composição (FR2). A mesma regra está em public/password-rules.js.
const MIN_LENGTH = 12;
const MAX_LENGTH = 64;
// Os 32 símbolos ASCII de U+0021 a U+007E que não são letra nem número.
const ASCII_SYMBOL = /[!-/:-@[-`{-~]/;

/** Caracteres de controle (Cc), U+2028 e U+2029: recusados na senha e no nome. */
export const FORBIDDEN_CHARACTERS = /[\p{Cc}\u2028\u2029]/u;

/** A senha em NFC, sem `trim`. */
export function normalizePassword(password: string): string {
  return password.normalize("NFC");
}

/** Regra do cadastro: 12 a 64 pontos de código, um símbolo ASCII, sem caracteres recusados. */
export function isValidRegistrationPassword(password: string): boolean {
  const normalized = normalizePassword(password);
  const length = [...normalized].length;
  return (
    length >= MIN_LENGTH &&
    length <= MAX_LENGTH &&
    ASCII_SYMBOL.test(normalized) &&
    !FORBIDDEN_CHARACTERS.test(normalized)
  );
}
