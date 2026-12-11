import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isValidRegistrationPassword,
  normalizePassword,
} from "./password-policy.js";

// A mesma tabela está em tests/web/password-rules.test.js (linha por linha).
const FAMILY = "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}"; // 5 pontos de código
const FLAG = "\u{1F1E7}\u{1F1F7}"; // 2 pontos de código
const CASES: ReadonlyArray<readonly [string, string, boolean]> = [
  ["11 caracteres com símbolo", "abcdefghij!", false],
  ["12 caracteres com símbolo", "abcdefghijk!", true],
  ["64 caracteres com símbolo", `${"a".repeat(63)}!`, true],
  ["65 caracteres com símbolo", `${"a".repeat(64)}!`, false],
  ["12 caracteres com um emoji simples", "abcdefghij!\u{1F600}", true],
  ["11 letras e a família, 5 pontos de código, somam 16", `${"a".repeat(10)}!${FAMILY}`, true],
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

describe("password-policy", () => {
  for (const [name, password, expected] of CASES) {
    it(`${name}: ${expected ? "aceita" : "recusa"}`, () => {
      assert.equal(isValidRegistrationPassword(password), expected);
    });
  }

  it("letra acentuada em NFD conta 1 por letra depois da normalização", () => {
    // "ação!" com 7 letras acentuadas em NFD: sem NFC passaria de 12.
    const nfd = "áéíóúãõ!ab".normalize("NFD"); // 10 caracteres em NFC
    assert.equal([...nfd].length > 12, true);
    assert.equal(isValidRegistrationPassword(nfd), false);
    assert.equal(isValidRegistrationPassword(`${nfd}cd`), true);
  });

  it("recusa U+2028 no meio de uma senha que seria válida", () => {
    assert.equal(isValidRegistrationPassword("abcdefg!hijk"), true);
    assert.equal(isValidRegistrationPassword("abcdefg!\u2028hijk"), false);
  });

  it("recusa U+2029 no meio de uma senha que seria válida", () => {
    assert.equal(isValidRegistrationPassword("abcdefg!\u2029hijk"), false);
  });

  it("normalizePassword aplica NFC e não aplica trim", () => {
    assert.equal(normalizePassword("cafe\u0301 "), "caf\u00e9 ");
  });
});
