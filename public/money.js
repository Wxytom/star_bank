// Conversão de valores entre reais (texto) e centavos (inteiro), sem ponto flutuante.

const MAX_CENTS = 9007199254740991n;
const AMOUNT_PATTERN = /^[0-9]+(,[0-9]{1,2})?$/;

/**
 * UI1: converte o texto digitado em reais para centavos inteiros.
 * Devolve { ok: true, cents } ou { ok: false, code: "INVALID_AMOUNT" }.
 */
export function parseReaisToCents(texto, { allowZero = false } = {}) {
  const invalid = { ok: false, code: "INVALID_AMOUNT" };
  if (typeof texto !== "string") return invalid;

  const limpo = texto.trim();
  if (!AMOUNT_PATTERN.test(limpo)) return invalid;

  const [inteira, decimal = ""] = limpo.split(",");
  const cents = BigInt(inteira) * 100n + BigInt(decimal.padEnd(2, "0"));

  if (cents > MAX_CENTS) return invalid;
  if (cents === 0n && !allowZero) return invalid;

  return { ok: true, cents: Number(cents) };
}

/**
 * UI2: mostra centavos inteiros como "R$ 1.234,56", com BigInt.
 */
export function formatCents(centavos) {
  const valor = BigInt(centavos);
  const inteira = (valor / 100n).toString();
  const decimal = (valor % 100n).toString().padStart(2, "0");
  const comMilhar = inteira.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `R$ ${comMilhar},${decimal}`;
}
