import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { NextFunction, Request, Response } from "express";
import { errorHandler } from "../app.js";
import {
  createSession,
  resetSessionStore,
  revalidate,
  setSessionClock,
} from "../services/session-service.js";
import {
  clearSessionCookie,
  noStore,
  parseSessionCookie,
  requireSession,
  writeSessionCookie,
} from "./session-middleware.js";

const MINUTE = 60 * 1000;

interface MockResponse {
  locals: Record<string, unknown>;
  headers: Record<string, string>;
  appended: string[];
  statusCode?: number;
  body?: unknown;
  headersSent: boolean;
  setHeader(name: string, value: string): void;
  append(name: string, value: string): void;
  status(code: number): MockResponse;
  json(body: unknown): void;
}

function mockResponse(): MockResponse {
  const res: MockResponse = {
    locals: {},
    headers: {},
    appended: [],
    headersSent: false,
    setHeader(name, value) {
      res.headers[name] = value;
    },
    append(name, value) {
      assert.equal(name, "Set-Cookie");
      res.appended.push(value);
    },
    status(code) {
      res.statusCode = code;
      return res;
    },
    json(body) {
      res.body = body;
    },
  };
  return res;
}

/** Roda requireSession e devolve o código do erro lançado, ou "OK" quando chamou next. */
function runRequireSession(cookie: string | undefined, res: MockResponse) {
  let called = false;
  const req = { headers: { cookie } } as unknown as Request;
  try {
    requireSession(
      req,
      res as unknown as Response,
      (() => {
        called = true;
      }) as NextFunction,
    );
  } catch (error) {
    return (error as { code?: string }).code;
  }
  return called ? "OK" : "NEXT_NOT_CALLED";
}

let clock = 0;

describe("session-middleware", () => {
  beforeEach(() => {
    resetSessionStore();
    clock = 5_000_000;
    setSessionClock(() => clock);
  });

  afterEach(() => {
    setSessionClock();
  });

  it("sem cookie dá UNAUTHENTICATED", () => {
    assert.equal(
      runRequireSession(undefined, mockResponse()),
      "UNAUTHENTICATED",
    );
    assert.equal(
      runRequireSession("outro=1", mockResponse()),
      "UNAUTHENTICATED",
    );
  });

  it("um cookie válido deixa passar e guarda conta e sessão em res.locals", () => {
    const id = createSession("conta-a");
    const res = mockResponse();
    assert.equal(runRequireSession(`x=1; sb_session=${id}`, res), "OK");
    assert.equal(res.locals.accountId, "conta-a");
    assert.equal(res.locals.sessionId, id);
  });

  it("sb_session válido duas vezes dá 401", () => {
    const id = createSession("conta-a");
    assert.equal(
      runRequireSession(`sb_session=${id}; sb_session=${id}`, mockResponse()),
      "UNAUTHENTICATED",
    );
  });

  it("sb_session=xyz seguido de um válido dá 401", () => {
    const id = createSession("conta-a");
    assert.equal(
      runRequireSession(`sb_session=xyz; sb_session=${id}`, mockResponse()),
      "UNAUTHENTICATED",
    );
  });

  it("valor com 42 caracteres e valor com + dão 401", () => {
    const id = createSession("conta-a");
    assert.equal(
      runRequireSession(`sb_session=${id.slice(0, 42)}`, mockResponse()),
      "UNAUTHENTICATED",
    );
    assert.equal(
      runRequireSession(`sb_session=${id.slice(0, 42)}+`, mockResponse()),
      "UNAUTHENTICATED",
    );
  });

  it("um identificador no formato certo mas desconhecido dá 401", () => {
    assert.equal(
      runRequireSession(`sb_session=${"a".repeat(43)}`, mockResponse()),
      "UNAUTHENTICATED",
    );
  });

  it("parseSessionCookie ignora nomes parecidos", () => {
    const id = "a".repeat(43);
    assert.equal(parseSessionCookie(`xsb_session=${id}`), undefined);
    assert.equal(parseSessionCookie(` sb_session = ${id} `), id);
  });

  it("um uso aceito renova o tempo sem uso", () => {
    const id = createSession("conta-a");
    clock += 10 * MINUTE;
    assert.equal(runRequireSession(`sb_session=${id}`, mockResponse()), "OK");
    clock += 14 * MINUTE;
    assert.equal(revalidate(id), "conta-a");
  });

  it("noStore grava Cache-Control: no-store e chama next", () => {
    const res = mockResponse();
    let called = false;
    noStore(
      {} as Request,
      res as unknown as Response,
      (() => {
        called = true;
      }) as NextFunction,
    );
    assert.equal(res.headers["Cache-Control"], "no-store");
    assert.ok(called);
  });

  it("o cookie escrito tem HttpOnly, SameSite=Strict e Path=/, sem Max-Age nem Secure", () => {
    const res = mockResponse();
    writeSessionCookie(res as unknown as Response, "a".repeat(43));
    assert.equal(
      res.appended[0],
      `sb_session=${"a".repeat(43)}; HttpOnly; SameSite=Strict; Path=/`,
    );
  });

  it("o cookie apagado leva Max-Age=0", () => {
    const res = mockResponse();
    clearSessionCookie(res as unknown as Response);
    assert.equal(
      res.appended[0],
      "sb_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0",
    );
  });

  it("toda resposta 401 UNAUTHENTICATED apaga o cookie e mantém no-store", () => {
    const res = mockResponse();
    noStore(
      {} as Request,
      res as unknown as Response,
      (() => undefined) as NextFunction,
    );
    let error: unknown;
    try {
      requireSession(
        { headers: {} } as unknown as Request,
        res as unknown as Response,
        (() => undefined) as NextFunction,
      );
    } catch (thrown) {
      error = thrown;
    }
    errorHandler(
      error,
      { method: "GET", path: "/me", body: undefined } as unknown as Request,
      res as unknown as Response,
      (() => undefined) as NextFunction,
    );
    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.body, {
      error: "Sua sessão terminou. Entre de novo.",
      code: "UNAUTHENTICATED",
    });
    assert.equal(res.appended.length, 1);
    assert.ok(res.appended[0]?.includes("Max-Age=0"));
    assert.equal(res.headers["Cache-Control"], "no-store");
  });
});
