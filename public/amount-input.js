// Soma dos valores rápidos ao campo de valor, em centavos inteiros (BigInt), sem ponto flutuante.

import { parseReaisToCents } from "./money.js";

const MAX_CENTS = 9007199254740991n;

/**
 * FR5.7: soma o valor de um botão rápido ao texto atual do campo.
 * Campo vazio conta como zero. Devolve { ok: true, text } com o texto em reais
 * (por exemplo "200,00", sem separador de milhar) ou { ok: false, code: "INVALID_AMOUNT" }.
 */
export function addToAmountText(currentText, addText) {
  const invalid = { ok: false, code: "INVALID_AMOUNT" };
  if (typeof currentText !== "string" || typeof addText !== "string") {
    return invalid;
  }

  const current =
    currentText.trim() === ""
      ? { ok: true, cents: 0 }
      : parseReaisToCents(currentText, { allowZero: true });
  const add = parseReaisToCents(addText, { allowZero: true });
  if (!current.ok || !add.ok) return invalid;

  const total = BigInt(current.cents) + BigInt(add.cents);
  if (total > MAX_CENTS) return invalid;

  const reais = (total / 100n).toString();
  const centavos = (total % 100n).toString().padStart(2, "0");
  return { ok: true, text: `${reais},${centavos}` };
}
