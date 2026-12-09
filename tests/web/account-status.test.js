import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  activeAccounts,
  closeScreenState,
  displayLabel,
  isClosed,
  sessionMenu,
} from "../../public/account-status.js";

const ana = {
  id: "a1",
  holderName: "Ana Souza",
  balanceCents: 1000,
  status: "active",
  closedAt: null,
};
const bruno = {
  id: "b2",
  holderName: "Bruno Lima",
  balanceCents: 0,
  status: "closed",
  closedAt: "2026-12-09T10:00:00.000Z",
};
const carla = {
  id: "c3",
  holderName: "Carla Dias",
  balanceCents: 0,
  status: "active",
  closedAt: null,
};

describe("isClosed", () => {
  it("é verdadeira só para a conta encerrada", () => {
    assert.equal(isClosed(ana), false);
    assert.equal(isClosed(bruno), true);
  });
});

describe("activeAccounts", () => {
  it("tira as encerradas e mantém a ordem", () => {
    assert.deepEqual(activeAccounts([ana, bruno, carla]), [ana, carla]);
  });
});

describe("displayLabel", () => {
  it("acrescenta (encerrada) só ao rótulo da conta encerrada", () => {
    assert.equal(displayLabel("Bruno Lima", bruno), "Bruno Lima (encerrada)");
    assert.equal(displayLabel("Ana Souza", ana), "Ana Souza");
  });

  it("sem conta conhecida, deixa o rótulo como está", () => {
    assert.equal(
      displayLabel("Conta não encontrada", undefined),
      "Conta não encontrada",
    );
  });
});

describe("sessionMenu", () => {
  it("conta ativa tem as 6 opções do menu", () => {
    assert.deepEqual(sessionMenu(ana), [
      "balance",
      "transfer",
      "history",
      "create",
      "close",
      "end",
    ]);
  });

  it("conta encerrada só tem saldo, extrato e encerrar sessão", () => {
    assert.deepEqual(sessionMenu(bruno), ["balance", "history", "end"]);
  });
});

describe("closeScreenState", () => {
  it("sem conta ativa (lista vazia ou só encerradas), o estado é vazio", () => {
    assert.deepEqual(closeScreenState([]), { empty: true });
    assert.deepEqual(closeScreenState([bruno]), { empty: true });
  });

  it("com ao menos uma conta ativa, o estado não é vazio", () => {
    assert.deepEqual(closeScreenState([bruno, carla]), { empty: false });
  });
});
