import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  cleanAccountNumber,
  isAccountNumber,
} from "../../public/transfer-accounts.js";

describe("isAccountNumber", () => {
  it("aceita 8 dígitos, inclusive começando com zero", () => {
    assert.equal(isAccountNumber("12345678"), true);
    assert.equal(isAccountNumber("04815162"), true);
  });

  it("recusa menos e mais de 8 dígitos", () => {
    assert.equal(isAccountNumber("1234567"), false);
    assert.equal(isAccountNumber("123456789"), false);
    assert.equal(isAccountNumber(""), false);
  });

  it("recusa letras, sinais e espaços no meio", () => {
    assert.equal(isAccountNumber("1234567a"), false);
    assert.equal(isAccountNumber("1234-678"), false);
    assert.equal(isAccountNumber("1234 5678"), false);
    assert.equal(isAccountNumber("-1234567"), false);
  });
});

describe("cleanAccountNumber", () => {
  it("tira os espaços das pontas e mantém o resto", () => {
    assert.equal(cleanAccountNumber("  04815162 "), "04815162");
    assert.equal(cleanAccountNumber("1234 5678"), "1234 5678");
  });

  it("valor que não é texto vira texto vazio", () => {
    assert.equal(cleanAccountNumber(undefined), "");
    assert.equal(cleanAccountNumber(12345678), "");
  });
});
