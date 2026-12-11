import assert from "node:assert/strict";
import { afterEach, before, beforeEach, describe, it, mock } from "node:test";
import type { NextFunction, Request, Response } from "express";
import { createApp, errorHandler } from "./app.js";
import { createAccountHandler } from "./controllers/account-creation-controller.js";
import {
  loginHandler,
  logoutHandler,
} from "./controllers/session-controller.js";
import { createTransferHandler } from "./controllers/transfer-controller.js";
import { DomainError } from "./errors/domain-error.js";
import { createAccount } from "./services/account-creation-service.js";
import {
  findAccountById,
  resetAccountStore,
} from "./services/account-service.js";
import { noStore } from "./http/session-middleware.js";
import {
  resetLoginThrottle,
  setThrottleClock,
} from "./services/login-throttle.js";
import { initPasswordHasher } from "./services/password-hasher.js";
import {
  createSession,
  deleteSession,
  resetSessionStore,
  revalidate,
} from "./services/session-service.js";
import {
  listTransfers,
  resetTransferStore,
} from "./services/transfer-service.js";

const PASSWORD = "frase de teste do caixa!";

interface Layer {
  name: string;
  handle: { stack?: Layer[] };
  route?: { path: string; methods: Record<string, boolean>; stack: Layer[] };
}

/** Peças de cada rota de createApp(), lidas da pilha, sem abrir porta. */
function routePieces(): Map<string, string[]> {
  const app = createApp() as unknown as { router: { stack: Layer[] } };
  const apiRouter = app.router.stack.find((layer) => layer.handle.stack);
  const pieces = new Map<string, string[]>();
  for (const layer of apiRouter?.handle.stack ?? []) {
    if (!layer.route) continue;
    for (const method of Object.keys(layer.route.methods)) {
      pieces.set(
        `${method.toUpperCase()} ${layer.route.path}`,
        layer.route.stack.map((piece) => piece.name),
      );
    }
  }
  return pieces;
}

interface MockResponse {
  locals: Record<string, unknown>;
  appended: string[];
  headers: Record<string, string>;
  statusCode?: number;
  body?: unknown;
  ended: boolean;
  headersSent: boolean;
  append(name: string, value: string): void;
  setHeader(name: string, value: string): void;
  status(code: number): MockResponse;
  json(body: unknown): void;
  end(): void;
}

function mockResponse(locals: Record<string, unknown> = {}): MockResponse {
  const res: MockResponse = {
    locals,
    appended: [],
    headers: {},
    ended: false,
    headersSent: false,
    append(_name, value) {
      res.appended.push(value);
    },
    setHeader(name, value) {
      res.headers[name] = value;
    },
    status(code) {
      res.statusCode = code;
      return res;
    },
    json(body) {
      res.body = body;
    },
    end() {
      res.ended = true;
    },
  };
  return res;
}

const noopNext = (() => undefined) as NextFunction;

function request(parts: Record<string, unknown>): Request {
  return {
    headers: {},
    header(name: string) {
      const headers = (parts.headers ?? {}) as Record<string, string>;
      return headers[name];
    },
    ...parts,
  } as unknown as Request;
}

async function newAccount(holderName: string, initialBalanceCents: number) {
  return createAccount({
    holderName,
    initialBalanceCents,
    password: PASSWORD,
    passwordConfirmation: PASSWORD,
  });
}

describe("app: pilha de rotas", () => {
  it("noStore é a primeira peça do login e de cada rota autenticada", () => {
    const pieces = routePieces();
    const guarded = [
      "POST /session",
      "DELETE /session",
      "GET /me",
      "GET /me/transfers",
      "GET /me/transfers/:transferId",
      "POST /me/close",
      "GET /destination-accounts/:accountNumber",
      "POST /transfers",
    ];
    for (const route of guarded) {
      assert.equal(pieces.get(route)?.[0], "noStore", route);
    }
  });

  it("requireSession é a segunda peça das autenticadas e vem antes de jsonBody em POST /transfers", () => {
    const pieces = routePieces();
    const authenticated = [
      "DELETE /session",
      "GET /me",
      "GET /me/transfers",
      "GET /me/transfers/:transferId",
      "POST /me/close",
      "GET /destination-accounts/:accountNumber",
      "POST /transfers",
    ];
    for (const route of authenticated) {
      assert.equal(pieces.get(route)?.[1], "requireSession", route);
    }
    const transfer = pieces.get("POST /transfers") ?? [];
    assert.ok(
      transfer.indexOf("requireSession") < transfer.indexOf("readJsonBody"),
    );
    assert.equal(
      pieces.get("POST /session")?.includes("requireSession"),
      false,
    );
    assert.deepEqual(pieces.get("POST /accounts")?.slice(0, 1), [
      "readJsonBody",
    ]);
  });

  it("as rotas antigas por UUID e as listas públicas não existem", () => {
    const routes = [...routePieces().keys()];
    for (const old of [
      "GET /accounts",
      "GET /accounts/:id",
      "GET /accounts/:id/transfers",
      "POST /accounts/:id/close",
      "GET /transfers",
      "GET /transfers/:id",
    ]) {
      assert.ok(!routes.includes(old), old);
    }
    assert.equal(routes.length, 9);
  });
});

/** Passa pelas peças de POST /session: noStore, o handler e o tratamento de erros. */
async function postSession(
  body: unknown,
  cookie?: string,
): Promise<MockResponse> {
  const res = mockResponse();
  const req = request({
    method: "POST",
    path: "/session",
    body,
    headers: cookie === undefined ? {} : { cookie },
  });
  noStore(req, res as unknown as Response, noopNext);
  try {
    await loginHandler(req, res as unknown as Response, noopNext);
  } catch (error) {
    errorHandler(error, req, res as unknown as Response, noopNext);
  }
  return res;
}

describe("app: limite de login (POST /session)", () => {
  before(async () => {
    await initPasswordHasher();
  });

  beforeEach(() => {
    resetAccountStore();
    resetSessionStore();
    resetLoginThrottle();
    setThrottleClock(() => 5_000_000);
    mock.method(console, "warn", () => undefined);
  });

  afterEach(() => {
    mock.restoreAll();
    setThrottleClock();
    resetLoginThrottle();
  });

  async function fiveWrongAttempts(accountNumber: string): Promise<void> {
    for (let i = 0; i < 5; i += 1) {
      const res = await postSession({ accountNumber, password: "errada123" });
      assert.equal(res.statusCode, 401);
    }
  }

  it("a 6ª tentativa recebe 429 com código, mensagem, Retry-After e no-store, sem Set-Cookie", async () => {
    const account = await newAccount("Ana", 0);
    await fiveWrongAttempts(account.accountNumber);
    const res = await postSession({
      accountNumber: account.accountNumber,
      password: PASSWORD,
    });
    assert.equal(res.statusCode, 429);
    assert.deepEqual(res.body, {
      error:
        "Muitas tentativas de entrar. Aguarde alguns minutos e tente de novo.",
      code: "TOO_MANY_LOGIN_ATTEMPTS",
    });
    assert.match(res.headers["Retry-After"] ?? "", /^[1-9][0-9]*$/);
    assert.equal(res.headers["Retry-After"], String(15 * 60));
    assert.equal(res.headers["Cache-Control"], "no-store");
    assert.equal(res.appended.length, 0);
  });

  it("a 429 de um número existente e a de um inexistente são iguais", async () => {
    const account = await newAccount("Ana", 0);
    await fiveWrongAttempts(account.accountNumber);
    await fiveWrongAttempts("99999999");
    const existing = await postSession({
      accountNumber: account.accountNumber,
      password: PASSWORD,
    });
    const unknown = await postSession({
      accountNumber: "99999999",
      password: PASSWORD,
    });
    assert.equal(existing.statusCode, 429);
    assert.equal(unknown.statusCode, 429);
    assert.deepEqual(existing.body, unknown.body);
    assert.equal(existing.headers["Retry-After"], unknown.headers["Retry-After"]);
    assert.equal(existing.headers["Cache-Control"], "no-store");
    assert.equal(unknown.headers["Cache-Control"], "no-store");
  });

  it("com o limite travado, um corpo inválido continua recebendo 400 e não conta como falha", async () => {
    const account = await newAccount("Ana", 0);
    await fiveWrongAttempts(account.accountNumber);
    const invalid = await postSession({ accountNumber: account.accountNumber });
    assert.equal(invalid.statusCode, 400);
    assert.equal(
      (invalid.body as { code: string }).code,
      "VALIDATION_ERROR",
    );
    assert.equal(invalid.headers["Retry-After"], undefined);
    // Corpos inválidos de outro número não gastam o limite global.
    for (let i = 0; i < 30; i += 1) {
      const res = await postSession({ accountNumber: "11111111" });
      assert.equal(res.statusCode, 400);
    }
    const ok = await postSession({
      accountNumber: "11111111",
      password: "qualquer",
    });
    assert.equal(ok.statusCode, 401);
  });

  it("a 429 não tem Set-Cookie e não mexe na sessão existente", async () => {
    const accountA = await newAccount("Ana", 0);
    const accountB = await newAccount("Bruno", 0);
    const loginA = await postSession({
      accountNumber: accountA.accountNumber,
      password: PASSWORD,
    });
    assert.equal(loginA.statusCode, 200);
    const cookie = loginA.appended[0] ?? "";
    const sessionId = cookie.slice("sb_session=".length, "sb_session=".length + 43);
    assert.equal(revalidate(sessionId), accountA.id);

    await fiveWrongAttempts(accountB.accountNumber);
    const refused = await postSession(
      { accountNumber: accountB.accountNumber, password: PASSWORD },
      `sb_session=${sessionId}`,
    );
    assert.equal(refused.statusCode, 429);
    assert.equal(refused.appended.length, 0);
    assert.equal(revalidate(sessionId), accountA.id);
  });

  it("a linha de log da recusa tem só o code, sem número nem senha", async () => {
    const account = await newAccount("Ana", 0);
    await fiveWrongAttempts(account.accountNumber);
    const warn = mock.method(console, "warn", () => undefined);
    await postSession({
      accountNumber: account.accountNumber,
      password: PASSWORD,
    });
    const line = String(warn.mock.calls[0]?.arguments[0]);
    assert.deepEqual(JSON.parse(line.replace(/^[^{]*/, "")), {
      code: "TOO_MANY_LOGIN_ATTEMPTS",
    });
    assert.ok(!line.includes(account.accountNumber));
    assert.ok(!line.includes(PASSWORD));
  });
});

describe("app: handlers e log de recusas", () => {
  before(async () => {
    await initPasswordHasher();
  });

  beforeEach(() => {
    resetAccountStore();
    resetTransferStore();
    resetSessionStore();
    resetLoginThrottle();
    setThrottleClock(() => 5_000_000);
  });

  afterEach(() => {
    mock.restoreAll();
    setThrottleClock();
    resetLoginThrottle();
  });

  it("POST /transfers com a sessão apagada antes da revalidação dá 401 e não muda saldos", async () => {
    const from = await newAccount("Ana", 10000);
    const to = await newAccount("Bruno", 0);
    const sessionId = createSession(from.id);
    // A sessão foi aceita por requireSession; a leitura do corpo demorou e ela foi apagada.
    deleteSession(sessionId);
    const req = request({
      body: { toAccountNumber: to.accountNumber, amountCents: 500 },
      headers: { "Idempotency-Key": "k1" },
    });
    const res = mockResponse({ accountId: from.id, sessionId });
    assert.throws(
      () => createTransferHandler(req, res as unknown as Response, noopNext),
      (error: { code?: string }) => error.code === "UNAUTHENTICATED",
    );
    assert.equal(findAccountById(from.id)?.balanceCents, 10000);
    assert.equal(findAccountById(to.id)?.balanceCents, 0);
    assert.equal(listTransfers().length, 0);
  });

  it("POST /transfers com sessão válida usa a conta da sessão e responde 201 com TransferView", async () => {
    const from = await newAccount("Ana", 10000);
    const to = await newAccount("Bruno", 0);
    const sessionId = createSession(from.id);
    const req = request({
      body: { toAccountNumber: to.accountNumber, amountCents: 500 },
      headers: { "Idempotency-Key": "k1" },
    });
    const res = mockResponse({ accountId: from.id, sessionId });
    createTransferHandler(req, res as unknown as Response, noopNext);
    assert.equal(res.statusCode, 201);
    assert.equal((res.body as { direction: string }).direction, "sent");
    assert.equal(findAccountById(from.id)?.balanceCents, 9500);
    assert.equal(findAccountById(to.id)?.balanceCents, 500);
  });

  it("POST /transfers recusa um campo de origem enviado pelo cliente (FR6.1)", async () => {
    const from = await newAccount("Ana", 10000);
    const to = await newAccount("Bruno", 0);
    const sessionId = createSession(from.id);
    const req = request({
      body: {
        fromAccountId: to.id,
        toAccountNumber: to.accountNumber,
        amountCents: 500,
      },
      headers: { "Idempotency-Key": "k1" },
    });
    assert.throws(
      () =>
        createTransferHandler(
          req,
          mockResponse({
            accountId: from.id,
            sessionId,
          }) as unknown as Response,
          noopNext,
        ),
      (error: { code?: string }) => error.code === "VALIDATION_ERROR",
    );
  });

  it("o cadastro responde 201 sem senha, hash nem Set-Cookie (FR2.8, FR5.2)", async () => {
    const res = mockResponse();
    await createAccountHandler(
      request({
        body: {
          holderName: "Ana",
          initialBalanceCents: 100,
          password: PASSWORD,
          passwordConfirmation: PASSWORD,
        },
      }),
      res as unknown as Response,
      noopNext,
    );
    assert.equal(res.statusCode, 201);
    const text = JSON.stringify(res.body);
    assert.ok(!text.includes(PASSWORD));
    assert.ok(!text.includes("argon2"));
    assert.equal(res.appended.length, 0);
  });

  it("login e sair: o cookie sai no login e é apagado em DELETE /session", async () => {
    const account = await newAccount("Ana", 0);
    const loginRes = mockResponse();
    await loginHandler(
      request({
        body: { accountNumber: account.accountNumber, password: PASSWORD },
      }),
      loginRes as unknown as Response,
      noopNext,
    );
    assert.equal(loginRes.statusCode, 200);
    const cookie = loginRes.appended[0] ?? "";
    assert.match(
      cookie,
      /^sb_session=[A-Za-z0-9_-]{43}; HttpOnly; SameSite=Strict; Path=\/$/,
    );
    const sessionId = cookie.slice(
      "sb_session=".length,
      "sb_session=".length + 43,
    );
    assert.equal(revalidate(sessionId), account.id);

    const logoutRes = mockResponse({ sessionId });
    logoutHandler(request({}), logoutRes as unknown as Response, noopNext);
    assert.equal(logoutRes.statusCode, 204);
    assert.ok(logoutRes.appended[0]?.includes("Max-Age=0"));
    assert.equal(revalidate(sessionId), undefined);
  });

  it("login recusado e cadastro recusado logam só o code (NFR5)", async () => {
    const warn = mock.method(console, "warn", () => undefined);
    const account = await newAccount("Ana", 0);
    const send = (path: string, error: unknown, body: unknown) =>
      errorHandler(
        error,
        request({ method: "POST", path, body }),
        mockResponse() as unknown as Response,
        noopNext,
      );

    let loginError: unknown;
    try {
      await loginHandler(
        request({
          body: {
            accountNumber: account.accountNumber,
            password: "Errada123Senha",
          },
        }),
        mockResponse() as unknown as Response,
        noopNext,
      );
    } catch (error) {
      loginError = error;
    }
    send("/session", loginError, {
      accountNumber: account.accountNumber,
      password: "Errada123Senha",
    });

    let registrationError: unknown;
    try {
      await createAccountHandler(
        request({
          body: {
            holderName: "Bia",
            initialBalanceCents: 0,
            password: PASSWORD,
            passwordConfirmation: "outra frase do caixa?",
          },
        }),
        mockResponse() as unknown as Response,
        noopNext,
      );
    } catch (error) {
      registrationError = error;
    }
    send("/accounts", registrationError, {});

    const lines = warn.mock.calls.map((call) => String(call.arguments[0]));
    assert.equal(lines.length, 2);
    const login = JSON.parse(lines[0]?.replace(/^[^{]*/, "") ?? "{}");
    const registration = JSON.parse(lines[1]?.replace(/^[^{]*/, "") ?? "{}");
    assert.deepEqual(login, { code: "INVALID_CREDENTIALS" });
    assert.deepEqual(registration, { code: "PASSWORD_MISMATCH" });
    const all = lines.join("\n");
    assert.ok(!all.includes("Errada123Senha"));
    assert.ok(!all.includes(PASSWORD));
    assert.ok(!all.includes(account.accountNumber));
  });

  it("a recusa de POST /transfers loga só code e amountCents, sem número, chave nem cookie", () => {
    const warn = mock.method(console, "warn", () => undefined);
    errorHandler(
      new DomainError(
        "DESTINATION_UNAVAILABLE",
        "Conta de destino indisponível.",
      ),
      request({
        method: "POST",
        path: "/transfers",
        body: { toAccountNumber: "12345678", amountCents: 700 },
        headers: {
          cookie: `sb_session=${"a".repeat(43)}`,
          "Idempotency-Key": "chave-x",
        },
      }),
      mockResponse() as unknown as Response,
      noopNext,
    );
    const line = String(warn.mock.calls[0]?.arguments[0]);
    const entry = JSON.parse(line.replace(/^[^{]*/, ""));
    assert.deepEqual(entry, {
      code: "DESTINATION_UNAVAILABLE",
      amountCents: 700,
    });
    assert.ok(!line.includes("12345678"));
    assert.ok(!line.includes("chave-x"));
    assert.ok(!line.includes("sb_session"));
  });
});
