import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  destinationAccounts,
  transferDestinations,
} from "../../public/transfer-accounts.js";

const ana = { id: "a1", holderName: "Ana Souza", balanceCents: 1000 };
const bruno = { id: "b2", holderName: "Bruno Lima", balanceCents: 2000 };
const carla = { id: "c3", holderName: "Carla Dias", balanceCents: 3000 };

describe("destinationAccounts", () => {
  it("tira a conta de origem e mantém a ordem das outras", () => {
    assert.deepEqual(destinationAccounts([ana, bruno, carla], "b2"), [
      ana,
      carla,
    ]);
  });

  it("sem origem devolve todas as contas", () => {
    assert.deepEqual(destinationAccounts([ana, bruno], ""), [ana, bruno]);
  });

  it("origem que não está na lista devolve todas as contas", () => {
    assert.deepEqual(destinationAccounts([ana, bruno], "zzz"), [ana, bruno]);
  });

  it("lista vazia devolve lista vazia", () => {
    assert.deepEqual(destinationAccounts([], "a1"), []);
  });
});

describe("transferDestinations", () => {
  const encerrada = { ...carla, status: "closed" };
  const ativa = (account) => ({ ...account, status: "active" });

  it("tira a origem e as contas encerradas e mantém a ordem", () => {
    const dias = ativa({ id: "d4", holderName: "Davi Melo", balanceCents: 0 });
    assert.deepEqual(
      transferDestinations([ativa(ana), ativa(bruno), encerrada, dias], "b2"),
      [ativa(ana), dias],
    );
  });

  it("lista só com a origem e contas encerradas dá lista vazia", () => {
    assert.deepEqual(transferDestinations([ativa(ana), encerrada], "a1"), []);
  });

  it("lista vazia dá lista vazia", () => {
    assert.deepEqual(transferDestinations([], "a1"), []);
  });
});
