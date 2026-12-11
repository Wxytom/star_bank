import type { RequestHandler, Response } from "express";
import { DomainError } from "../errors/domain-error.js";
import {
  SESSION_ID_PATTERN,
  validateAndTouch,
} from "../services/session-service.js";

export const SESSION_COOKIE_NAME = "sb_session";

const COOKIE_ATTRIBUTES = "HttpOnly; SameSite=Strict; Path=/";

/**
 * Lê o identificador de sessão do cabeçalho Cookie (security-design, seção 2).
 * Sem par `sb_session`, com mais de um par (mesmo que um seja válido) ou com um
 * valor que não tem exatamente 43 caracteres base64url, não há sessão.
 */
export function parseSessionCookie(
  header: string | undefined,
): string | undefined {
  if (header === undefined) return undefined;
  const values: string[] = [];
  for (const pair of header.split(";")) {
    const separator = pair.indexOf("=");
    if (separator < 0) continue;
    if (pair.slice(0, separator).trim() === SESSION_COOKIE_NAME) {
      values.push(pair.slice(separator + 1).trim());
    }
  }
  if (values.length !== 1) return undefined;
  const [value] = values;
  return value !== undefined && SESSION_ID_PATTERN.test(value)
    ? value
    : undefined;
}

/** Cookie de sessão: sem Max-Age, Expires nem Secure (A4). */
export function writeSessionCookie(res: Response, sessionId: string): void {
  res.append(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=${sessionId}; ${COOKIE_ATTRIBUTES}`,
  );
}

/** Apaga o cookie no navegador (D2). */
export function clearSessionCookie(res: Response): void {
  res.append(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=; ${COOKIE_ATTRIBUTES}; Max-Age=0`,
  );
}

/**
 * Primeira peça do login e de toda rota autenticada: vale para todas as
 * respostas delas, inclusive as de erro e as 401 (D2).
 */
export const noStore: RequestHandler = function noStore(_req, res, next) {
  res.setHeader("Cache-Control", "no-store");
  next();
};

/**
 * Segunda peça das rotas autenticadas (D1, passo 2): valida a sessão do cookie,
 * renova o tempo sem uso e guarda a conta e a sessão em `res.locals`. Não lê o corpo.
 */
export const requireSession: RequestHandler = function requireSession(
  req,
  res,
  next,
) {
  const sessionId = parseSessionCookie(req.headers.cookie);
  const accountId =
    sessionId === undefined ? undefined : validateAndTouch(sessionId);
  if (sessionId === undefined || accountId === undefined) {
    throw unauthenticated();
  }
  res.locals.accountId = accountId;
  res.locals.sessionId = sessionId;
  next();
};

export function unauthenticated(): DomainError {
  return new DomainError(
    "UNAUTHENTICATED",
    "Sua sessão terminou. Entre de novo.",
  );
}
