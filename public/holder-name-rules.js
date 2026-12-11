// Regra do nome do titular na interface (FR4.4): de 1 a 100 caracteres depois de remover
// os espaços das pontas, e nenhum caractere de controle, U+2028 nem U+2029 no texto original.
// Função pura: sem página e sem rede. A mesma regra está em src/services/holder-name-policy.ts;
// o servidor confere de novo.

export const MAX_HOLDER_NAME_LENGTH = 100;
const FORBIDDEN_CHARACTERS = /[\p{Cc}\u2028\u2029]/u;

/**
 * Devolve "LENGTH" quando o nome fica vazio ou passa de 100 caracteres depois do trim,
 * "CONTROL_CHARACTERS" quando o texto original tem um caractere recusado (checado
 * antes do trim, que removeria esses caracteres das pontas), ou null quando está certo.
 */
export function holderNameProblem(name) {
  if (typeof name !== "string") return "LENGTH";
  const trimmed = name.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_HOLDER_NAME_LENGTH) {
    return "LENGTH";
  }
  if (FORBIDDEN_CHARACTERS.test(name)) return "CONTROL_CHARACTERS";
  return null;
}
