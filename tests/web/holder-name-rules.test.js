import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { holderNameProblem } from "../../public/holder-name-rules.js";

describe("holderNameProblem", () => {
  for (const name of [
    "José da Silva-Araújo",
    "Maria D'Ávila",
    "Ana O\u2019Neil",
    "J. R. Souza, Jr.",
    "Zoë Ñúñez",
  ]) {
    it(`aceita ${name}`, () => {
      assert.equal(holderNameProblem(name), null);
    });
  }

  it("recusa quebra de linha no meio e na ponta, e tabulação", () => {
    assert.equal(holderNameProblem("Ana\nSilva"), "CONTROL_CHARACTERS");
    assert.equal(holderNameProblem("Ana\n"), "CONTROL_CHARACTERS");
    assert.equal(holderNameProblem("Ana\tSilva"), "CONTROL_CHARACTERS");
  });

  it("recusa U+2028 no meio e na ponta (onde o trim o removeria)", () => {
    assert.equal(holderNameProblem("Ana\u2028Silva"), "CONTROL_CHARACTERS");
    assert.equal(holderNameProblem("Ana\u2028"), "CONTROL_CHARACTERS");
  });

  it("recusa U+2029 no meio e na ponta (onde o trim o removeria)", () => {
    assert.equal(holderNameProblem("Ana\u2029Silva"), "CONTROL_CHARACTERS");
    assert.equal(holderNameProblem("\u2029Ana"), "CONTROL_CHARACTERS");
  });

  it("tamanho: vazio, só espaços e quebra de linha sozinha dão LENGTH; 100 passa e 101 não", () => {
    assert.equal(holderNameProblem(""), "LENGTH");
    assert.equal(holderNameProblem("   "), "LENGTH");
    assert.equal(holderNameProblem("\n"), "LENGTH");
    assert.equal(holderNameProblem("a".repeat(100)), null);
    assert.equal(holderNameProblem("a".repeat(101)), "LENGTH");
    assert.equal(holderNameProblem(undefined), "LENGTH");
  });
});
