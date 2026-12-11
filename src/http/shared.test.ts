import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { DomainError } from "../errors/domain-error.js";
import { toHttpError } from "./shared.js";

const SECRET_PASSWORD = "Abc123Def456Gh";
const SECRET_HASH = "$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$aGFzaA";

describe("shared: toHttpError", () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it("um erro de domínio vira o status da tabela e o corpo { error, code }", () => {
    const error = toHttpError(
      new DomainError(
        "INVALID_CREDENTIALS",
        "Número da conta ou senha inválidos.",
      ),
    );
    assert.equal(error.status, 401);
    assert.deepEqual(error.body, {
      error: "Número da conta ou senha inválidos.",
      code: "INVALID_CREDENTIALS",
    });
  });

  it("o log do erro 500 não deixa senha, hash nem mensagem, e a resposta é a 500 genérica", () => {
    const spy = mock.method(console, "error", () => undefined);
    const message = `senha ${SECRET_PASSWORD} hash ${SECRET_HASH}`;
    const cause = new Error(`causa ${SECRET_PASSWORD}`);
    const error = new Error(message, { cause });
    const result = toHttpError(error);

    assert.equal(result.status, 500);
    assert.deepEqual(result.body, {
      error: "Erro interno do servidor.",
      code: "INTERNAL_ERROR",
    });
    assert.equal(spy.mock.calls.length, 1);
    const line = spy.mock.calls
      .map((call) => call.arguments.map(String).join(" "))
      .join("\n");
    assert.ok(!line.includes(SECRET_PASSWORD));
    assert.ok(!line.includes(SECRET_HASH));
    assert.ok(!line.includes("senha "));
    assert.ok(!line.includes("causa"));
    const entry = JSON.parse(line.replace(/^[^{]*/, ""));
    assert.deepEqual(Object.keys(entry).sort(), ["code", "frames", "name"]);
    assert.equal(entry.code, "INTERNAL_ERROR");
    assert.equal(entry.name, "Error");
    assert.ok(Array.isArray(entry.frames) && entry.frames.length <= 10);
    assert.ok(entry.frames.every((frame: string) => frame.startsWith("at ")));
  });

  it("uma mensagem que imita uma linha de pilha também não vaza", () => {
    const spy = mock.method(console, "error", () => undefined);
    const forged = new Error(
      `x\n    at ${SECRET_PASSWORD} (arquivo.ts:1:1)\n    at ${SECRET_HASH}:2:2`,
    );
    toHttpError(forged);
    const line = spy.mock.calls
      .map((call) => call.arguments.map(String).join(" "))
      .join("\n");
    assert.ok(!line.includes(SECRET_PASSWORD));
    assert.ok(!line.includes(SECRET_HASH));
  });

  it("um valor lançado que não é Error vira name unknown, sem texto", () => {
    const spy = mock.method(console, "error", () => undefined);
    const result = toHttpError(`texto com ${SECRET_PASSWORD}`);
    assert.equal(result.status, 500);
    const line = String(spy.mock.calls[0]?.arguments[0]);
    assert.ok(!line.includes(SECRET_PASSWORD));
    const entry = JSON.parse(line.replace(/^[^{]*/, ""));
    assert.equal(entry.name, "unknown");
    assert.deepEqual(entry.frames, []);
  });
});
