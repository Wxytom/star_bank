import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { accountLabels, accountLine } from "../../public/account-labels.js";

const ANA = { id: "11111111-1111-4111-8111-111111111111", holderName: "Ana" };
const BRUNO = {
  id: "22222222-2222-4222-8222-222222222222",
  holderName: "Bruno",
};
const ANA_2 = { id: "33333333-3333-4333-8333-333333333333", holderName: "Ana" };

describe("accountLine", () => {
  it("mostra o nome e o número da conta, sem UUID", () => {
    assert.equal(
      accountLine({ holderName: "Ana", accountNumber: "04815162" }),
      "Ana (conta 04815162)",
    );
  });
});

describe("accountLabels", () => {
  it("deixa só o nome quando os nomes são únicos", () => {
    const labels = accountLabels([ANA, BRUNO]);
    assert.equal(labels.get(ANA.id), "Ana");
    assert.equal(labels.get(BRUNO.id), "Bruno");
  });

  it("numera Conta 1 e Conta 2 para nomes repetidos, na ordem da lista", () => {
    const labels = accountLabels([ANA, BRUNO, ANA_2]);
    assert.equal(labels.get(ANA.id), "Ana — Conta 1");
    assert.equal(labels.get(ANA_2.id), "Ana — Conta 2");
    assert.equal(labels.get(BRUNO.id), "Bruno");
  });

  it("nenhum rótulo contém o id nem parte dele", () => {
    const labels = accountLabels([ANA, BRUNO, ANA_2]);
    for (const account of [ANA, BRUNO, ANA_2]) {
      const label = labels.get(account.id);
      assert.ok(!label.includes(account.id));
      assert.ok(!label.includes(account.id.slice(0, 8)));
    }
  });

  it("devolve um mapa vazio para uma lista vazia", () => {
    assert.equal(accountLabels([]).size, 0);
  });
});
