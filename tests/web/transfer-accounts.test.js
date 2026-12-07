import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { destinationAccounts } from "../../public/transfer-accounts.js";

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
