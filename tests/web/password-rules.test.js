import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isValidPassword,
  passwordProblem,
} from "../../public/password-rules.js";

const PASSWORD = "Teste123Senha4";

describe("isValidPassword", () => {
  it("aceita exatamente 14 letras ou números", () => {
    assert.equal(isValidPassword(PASSWORD), true);
    assert.equal(isValidPassword("ABCDEFGHIJKLMN"), true);
    assert.equal(isValidPassword("01234567890123"), true);
  });

  it("recusa 13 e 15 caracteres", () => {
    assert.equal(isValidPassword("Teste123Senha"), false);
    assert.equal(isValidPassword("Teste123Senha45"), false);
  });

  it("recusa símbolos, espaços, acentos e valores que não são texto", () => {
    assert.equal(isValidPassword("Teste123Senh!4"), false);
    assert.equal(isValidPassword("Teste123 enha4"), false);
    assert.equal(isValidPassword("Teste123Senhá4"), false);
    assert.equal(isValidPassword(undefined), false);
    assert.equal(isValidPassword(null), false);
  });
});

describe("passwordProblem", () => {
  it("devolve null quando a senha é válida e a confirmação é igual", () => {
    assert.equal(passwordProblem(PASSWORD, PASSWORD), null);
  });

  it("senha fora do formato vem antes da confirmação", () => {
    assert.equal(passwordProblem("curta", "outra"), "INVALID_PASSWORD");
    assert.equal(passwordProblem("curta", "curta"), "INVALID_PASSWORD");
  });

  it("confirmação diferente dá PASSWORD_MISMATCH, e maiúsculas fazem diferença", () => {
    assert.equal(
      passwordProblem(PASSWORD, "Outra456Senha7"),
      "PASSWORD_MISMATCH",
    );
    assert.equal(
      passwordProblem(PASSWORD, PASSWORD.toLowerCase()),
      "PASSWORD_MISMATCH",
    );
    assert.equal(passwordProblem(PASSWORD, ""), "PASSWORD_MISMATCH");
  });
});
