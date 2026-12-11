import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isValidPassword,
  normalizePassword,
  passwordProblem,
} from "../../public/password-rules.js";

const PASSWORD = "frase de teste do caixa!";
const FAMILY = "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}"; // 5 pontos de código
const FLAG = "\u{1F1E7}\u{1F1F7}"; // 2 pontos de código

// A mesma tabela está em src/services/password-policy.test.ts (linha por linha).
const CASES = [
  ["11 caracteres com símbolo", "abcdefghij!", false],
  ["12 caracteres com símbolo", "abcdefghijk!", true],
  ["64 caracteres com símbolo", `${"a".repeat(63)}!`, true],
  ["65 caracteres com símbolo", `${"a".repeat(64)}!`, false],
  ["12 caracteres com um emoji simples", "abcdefghij!\u{1F600}", true],
  [
    "11 letras e a família, 5 pontos de código, somam 16",
    `${"a".repeat(10)}!${FAMILY}`,
    true,
  ],
  ["família sozinha com símbolo não chega a 12", `abcde!${FAMILY}`, false],
  ["bandeira conta 2", `${"a".repeat(9)}!${FLAG}`, true],
  ["bandeira conta 2 (11 no total é pouco)", `${"a".repeat(8)}!${FLAG}`, false],
  ["sem símbolo", "abcdefghijkl", false],
  ["só o espaço como símbolo", "abcde fghijk", false],
  ["¿ como único símbolo", "abcdefghijk¿", false],
  ["com quebra de linha", "abcdefghij!\n", false],
  ["aceita D3f!Ne$10t0k", "D3f!Ne$10t0k", true],
  ["aceita minha frase secreta!", "minha frase secreta!", true],
  ["aceita ação rápida, sem pressa!", "ação rápida, sem pressa!", true],
];

describe("isValidPassword", () => {
  for (const [name, password, expected] of CASES) {
    it(`${name}: ${expected ? "aceita" : "recusa"}`, () => {
      assert.equal(isValidPassword(password), expected);
    });
  }

  it("letra acentuada em NFD conta 1 por letra depois da normalização", () => {
    const nfd = "áéíóúãõ!ab".normalize("NFD");
    assert.equal([...nfd].length > 12, true);
    assert.equal(isValidPassword(nfd), false);
    assert.equal(isValidPassword(`${nfd}cd`), true);
  });

  it("recusa U+2028 no meio de uma senha que seria válida", () => {
    assert.equal(isValidPassword("abcdefg!hijk"), true);
    assert.equal(isValidPassword("abcdefg!\u2028hijk"), false);
  });

  it("recusa U+2029 no meio de uma senha que seria válida", () => {
    assert.equal(isValidPassword("abcdefg!\u2029hijk"), false);
  });

  it("recusa valores que não são texto", () => {
    assert.equal(isValidPassword(undefined), false);
    assert.equal(isValidPassword(null), false);
  });

  it("normalizePassword aplica NFC e não aplica trim", () => {
    assert.equal(normalizePassword("cafe\u0301 "), "caf\u00e9 ");
  });
});

describe("passwordProblem", () => {
  it("devolve null quando a senha é válida e a confirmação é igual", () => {
    assert.equal(passwordProblem(PASSWORD, PASSWORD), null);
  });

  it("senha fora da regra vem antes da confirmação", () => {
    assert.equal(passwordProblem("curta", "outra"), "INVALID_PASSWORD");
    assert.equal(passwordProblem("curta", "curta"), "INVALID_PASSWORD");
    assert.equal(
      passwordProblem("Teste123Senha4", "Teste123Senha4"),
      "INVALID_PASSWORD",
    );
  });

  it("confirmação diferente dá PASSWORD_MISMATCH, e maiúsculas fazem diferença", () => {
    assert.equal(
      passwordProblem(PASSWORD, "outra frase do caixa?"),
      "PASSWORD_MISMATCH",
    );
    assert.equal(
      passwordProblem(PASSWORD, PASSWORD.toUpperCase()),
      "PASSWORD_MISMATCH",
    );
    assert.equal(passwordProblem(PASSWORD, ""), "PASSWORD_MISMATCH");
  });

  it("a confirmação é comparada depois do NFC", () => {
    const nfc = "caf\u00e9 do caixa!";
    assert.equal(passwordProblem(nfc, nfc.normalize("NFD")), null);
    assert.equal(passwordProblem(nfc.normalize("NFD"), nfc), null);
  });
});
