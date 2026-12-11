import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  displayLabel,
  isClosed,
  sessionMenu,
} from "../../public/account-status.js";

const ana = {
  accountNumber: "11111111",
  holderName: "Ana Souza",
  balanceCents: 1000,
  status: "active",
  closedAt: null,
};

const bruno = {
  accountNumber: "22222222",
  holderName: "Bruno Lima",
  balanceCents: 0,
  status: "closed",
  closedAt: "2026-12-09T10:00:00.000Z",
};

describe("isClosed", () => {
  it("é verdadeira só para a conta encerrada", () => {
    assert.equal(isClosed(ana), false);
    assert.equal(isClosed(bruno), true);
    assert.equal(isClosed(undefined), false);
  });
});

describe("displayLabel", () => {
  it("acrescenta (encerrada) só ao rótulo da conta encerrada", () => {
    assert.equal(displayLabel("Bruno Lima", bruno), "Bruno Lima (encerrada)");
    assert.equal(displayLabel("Ana Souza", ana), "Ana Souza");
  });

  it("sem conta conhecida, deixa o rótulo como está", () => {
    assert.equal(displayLabel("Sem conta", undefined), "Sem conta");
  });
});

describe("sessionMenu", () => {
  it("conta ativa tem saldo, transferência, extrato, encerrar conta e sair", () => {
    assert.deepEqual(sessionMenu(ana), [
      "balance",
      "transfer",
      "history",
      "close",
      "end",
    ]);
  });

  it("não oferece criar conta dentro da sessão (A10)", () => {
    assert.ok(!sessionMenu(ana).includes("create"));
  });

  it("conta encerrada só tem saldo, extrato e sair", () => {
    assert.deepEqual(sessionMenu(bruno), ["balance", "history", "end"]);
  });
});
