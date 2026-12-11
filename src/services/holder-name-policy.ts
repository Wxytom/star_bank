import { FORBIDDEN_CHARACTERS } from "./password-policy.js";

/**
 * Diz se o nome tem caracteres de controle, U+2028 ou U+2029 (FR4). Deve ser
 * chamada com o texto original, antes do `trim`, que removeria esses
 * caracteres das pontas.
 */
export function hasForbiddenCharacters(text: string): boolean {
  return FORBIDDEN_CHARACTERS.test(text);
}
