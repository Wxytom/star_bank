import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getDummyHash,
  hashPassword,
  initPasswordHasher,
  verifyAgainstDummy,
  verifyPassword,
} from "./password-hasher.js";

const PASSWORD = "Teste123Senha4";

describe("password-hasher", () => {
  // Este teste vem primeiro: o arquivo roda em processo próprio e ainda sem inicialização.
  it("sem initPasswordHasher, o hash simulado dá erro interno e não é gerado", async () => {
    assert.throws(() => getDummyHash(), /não inicializado/);
    await assert.rejects(
      () => verifyAgainstDummy(PASSWORD),
      /não inicializado/,
    );
    assert.throws(() => getDummyHash(), /não inicializado/);
  });

  it("usa Argon2id com m=19456, t=2, p=1, salt de 16 bytes e leva menos de 1 s (NFR1)", async () => {
    const started = performance.now();
    const hashed = await hashPassword(PASSWORD);
    const elapsedMs = performance.now() - started;
    assert.ok(hashed.startsWith("$argon2id$v=19$m=19456,t=2,p=1$"));
    const salt = hashed.split("$")[4] ?? "";
    assert.equal(Buffer.from(salt, "base64").length, 16);
    assert.ok(elapsedMs < 1000, `um hash levou ${elapsedMs.toFixed(0)} ms`);
  });

  it("aceita a senha certa e recusa a errada, com salts diferentes por hash", async () => {
    const first = await hashPassword(PASSWORD);
    const second = await hashPassword(PASSWORD);
    assert.notEqual(first, second);
    assert.equal(await verifyPassword(first, PASSWORD), true);
    assert.equal(await verifyPassword(first, "Teste123Senha5"), false);
  });

  it("depois de initPasswordHasher, o hash simulado existe e a verificação dele dá false", async () => {
    await initPasswordHasher();
    assert.ok(getDummyHash().startsWith("$argon2id$v=19$m=19456,t=2,p=1$"));
    assert.equal(await verifyAgainstDummy(PASSWORD), false);
  });
});
