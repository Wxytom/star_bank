import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import {
  addAccount,
  findAccountById,
  listAccounts,
  resetAccountStore,
} from "./account-service.js";

describe("account-service", () => {
  beforeEach(() => {
    resetAccountStore();
  });

  it("carrega as três contas de exemplo com os saldos iniciais", () => {
    const items = listAccounts();
    assert.deepEqual(
      items.map((a) => [a.holderName, a.balanceCents]),
      [
        ["Ana Souza", 100000],
        ["Bruno Lima", 50000],
        ["Carla Dias", 0],
      ],
    );
    assert.ok(items.every((a) => a.createdAt === "2026-01-01T00:00:00.000Z"));
  });

  it("ordena por createdAt crescente e desempata pelo UUID crescente", () => {
    addAccount({
      id: "00000000-0000-4000-8000-000000000001",
      holderName: "Mais nova",
      balanceCents: 0,
      createdAt: "2026-02-01T00:00:00.000Z",
    });
    addAccount({
      id: "00000000-0000-4000-8000-000000000002",
      holderName: "Mesma data, UUID menor",
      balanceCents: 0,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const names = listAccounts().map((a) => a.holderName);
    assert.deepEqual(names, [
      "Mesma data, UUID menor",
      "Ana Souza",
      "Bruno Lima",
      "Carla Dias",
      "Mais nova",
    ]);
  });

  it("encontra a conta com o UUID em maiúsculas", () => {
    const account = findAccountById("3F1C2A4E-8B7D-4C6A-9E2F-1A2B3C4D5E01");
    assert.equal(account?.holderName, "Ana Souza");
  });

  it("devolve undefined para uma conta inexistente", () => {
    assert.equal(
      findAccountById("00000000-0000-4000-8000-0000000000ff"),
      undefined,
    );
  });
});
