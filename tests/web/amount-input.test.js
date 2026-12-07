import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { addToAmountText } from "../../public/amount-input.js";

describe("addToAmountText", () => {
  it("soma R$ 100 duas vezes e dá 200,00", () => {
    const first = addToAmountText("", "100,00");
    assert.deepEqual(first, { ok: true, text: "100,00" });
    assert.deepEqual(addToAmountText(first.text, "100,00"), {
      ok: true,
      text: "200,00",
    });
  });

  it("soma R$ 100 e depois R$ 50 e dá 150,00", () => {
    const first = addToAmountText("100,00", "50,00");
    assert.deepEqual(first, { ok: true, text: "150,00" });
  });

  it("soma o valor digitado 12,5 com R$ 10 e dá 22,50", () => {
    assert.deepEqual(addToAmountText("12,5", "10,00"), {
      ok: true,
      text: "22,50",
    });
  });

  it("soma R$ 20 e depois R$ 10 e dá 30,00", () => {
    const first = addToAmountText("", "20,00");
    assert.deepEqual(first, { ok: true, text: "20,00" });
    assert.deepEqual(addToAmountText(first.text, "10,00"), {
      ok: true,
      text: "30,00",
    });
  });

  it("trata campo vazio ou só com espaços como zero", () => {
    assert.deepEqual(addToAmountText("", "50,00"), {
      ok: true,
      text: "50,00",
    });
    assert.deepEqual(addToAmountText("   ", "50,00"), {
      ok: true,
      text: "50,00",
    });
  });

  it("recusa texto inválido sem somar", () => {
    const invalid = { ok: false, code: "INVALID_AMOUNT" };
    assert.deepEqual(addToAmountText("abc", "10,00"), invalid);
    assert.deepEqual(addToAmountText("1.000", "10,00"), invalid);
  });

  it("recusa soma acima do limite seguro e aceita exatamente o limite", () => {
    const invalid = { ok: false, code: "INVALID_AMOUNT" };
    assert.deepEqual(addToAmountText("90071992547409,91", "0,01"), invalid);
    assert.deepEqual(addToAmountText("90071992547409,90", "0,01"), {
      ok: true,
      text: "90071992547409,91",
    });
  });
});
