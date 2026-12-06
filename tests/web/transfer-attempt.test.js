import assert from "node:assert/strict";
import { test } from "node:test";
import { createTransferAttempts } from "../../public/transfer-attempt.js";

const dados = {
  fromAccountId: "conta-a",
  toAccountId: "conta-b",
  amountCents: 2500,
};

test("a primeira tentativa recebe uma chave nova", () => {
  const tentativas = createTransferAttempts();
  const chave = tentativas.keyFor(dados);
  assert.equal(typeof chave, "string");
  assert.ok(chave.length > 0);
});

test("reutiliza a chave após falha de comunicação com os mesmos dados", () => {
  const tentativas = createTransferAttempts();
  const primeira = tentativas.keyFor(dados);
  tentativas.markCommunicationFailure();
  assert.equal(tentativas.keyFor({ ...dados }), primeira);
});

test("gera chave nova se origem, destino ou valor mudam", () => {
  for (const mudanca of [
    { fromAccountId: "conta-c" },
    { toAccountId: "conta-c" },
    { amountCents: 2501 },
  ]) {
    const tentativas = createTransferAttempts();
    const primeira = tentativas.keyFor(dados);
    tentativas.markCommunicationFailure();
    assert.notEqual(tentativas.keyFor({ ...dados, ...mudanca }), primeira);
  }
});

test("gera chave nova depois de uma resposta definitiva", () => {
  const tentativas = createTransferAttempts();
  const primeira = tentativas.keyFor(dados);
  tentativas.markDefinitive();
  assert.notEqual(tentativas.keyFor(dados), primeira);
});

test("sem falha de comunicação registrada, não reutiliza a chave", () => {
  const tentativas = createTransferAttempts();
  const primeira = tentativas.keyFor(dados);
  assert.notEqual(tentativas.keyFor(dados), primeira);
});
