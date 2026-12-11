import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hasForbiddenCharacters } from "./holder-name-policy.js";

describe("holder-name-policy", () => {
  for (const name of [
    "José da Silva-Araújo",
    "Maria D'Ávila",
    "Ana O\u2019Neil",
    "J. R. Souza, Jr.",
    "Zoë Ñúñez",
  ]) {
    it(`aceita ${name}`, () => {
      assert.equal(hasForbiddenCharacters(name), false);
    });
  }

  it("recusa quebra de linha no meio e na ponta", () => {
    assert.equal(hasForbiddenCharacters("Ana\nSilva"), true);
    assert.equal(hasForbiddenCharacters("Ana\n"), true);
  });

  it("recusa tabulação", () => {
    assert.equal(hasForbiddenCharacters("Ana\tSilva"), true);
  });

  it("recusa U+2028 no meio e na ponta (onde o trim o removeria)", () => {
    assert.equal(hasForbiddenCharacters("Ana\u2028Silva"), true);
    assert.equal(hasForbiddenCharacters("Ana\u2028"), true);
  });

  it("recusa U+2029 no meio e na ponta (onde o trim o removeria)", () => {
    assert.equal(hasForbiddenCharacters("Ana\u2029Silva"), true);
    assert.equal(hasForbiddenCharacters("\u2029Ana"), true);
  });
});
