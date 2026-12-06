import assert from "node:assert/strict";
import { test } from "node:test";
import { formatCents, parseReaisToCents } from "../../public/money.js";

const INVALIDO = { ok: false, code: "INVALID_AMOUNT" };

test("aceita valores inteiros, com uma casa e com duas casas decimais", () => {
  assert.deepEqual(parseReaisToCents("123"), { ok: true, cents: 12300 });
  assert.deepEqual(parseReaisToCents("123,4"), { ok: true, cents: 12340 });
  assert.deepEqual(parseReaisToCents("123,45"), { ok: true, cents: 12345 });
});

test("remove espaços das pontas e aceita zeros à esquerda", () => {
  assert.deepEqual(parseReaisToCents(" 007 "), { ok: true, cents: 700 });
});

test("aceita 0,50 como 50 centavos", () => {
  assert.deepEqual(parseReaisToCents("0,50"), { ok: true, cents: 50 });
});

test("recusa textos fora do formato com INVALID_AMOUNT", () => {
  for (const texto of [
    "",
    "   ",
    ",50",
    "123,",
    "1,234",
    "1.000",
    "R$ 10",
    "1 0",
    "-5",
  ]) {
    assert.deepEqual(
      parseReaisToCents(texto, { allowZero: true }),
      INVALIDO,
      `"${texto}"`,
    );
  }
});

test("recusa valor acima de 9007199254740991 centavos e aceita o limite", () => {
  assert.deepEqual(parseReaisToCents("90071992547409,92"), INVALIDO);
  assert.deepEqual(parseReaisToCents("99999999999999999"), INVALIDO);
  assert.deepEqual(parseReaisToCents("90071992547409,91"), {
    ok: true,
    cents: 9007199254740991,
  });
});

test("aceita zero só com allowZero", () => {
  for (const texto of ["0", "00", "0,0", "0,00"]) {
    assert.deepEqual(parseReaisToCents(texto, { allowZero: true }), {
      ok: true,
      cents: 0,
    });
    assert.deepEqual(parseReaisToCents(texto, { allowZero: false }), INVALIDO);
    assert.deepEqual(parseReaisToCents(texto), INVALIDO);
  }
});

test("formatCents mostra reais com separador de milhar e duas casas", () => {
  assert.equal(formatCents(0), "R$ 0,00");
  assert.equal(formatCents(5), "R$ 0,05");
  assert.equal(formatCents(12345), "R$ 123,45");
  assert.equal(formatCents(100000), "R$ 1.000,00");
});

test("formatCents mantém a precisão no maior valor seguro", () => {
  assert.equal(formatCents(9007199254740991), "R$ 90.071.992.547.409,91");
});
