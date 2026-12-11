import express from "express";
import type { ErrorRequestHandler, RequestHandler } from "express";
import { fileURLToPath } from "node:url";
import { TooManyLoginAttemptsError } from "./errors/domain-error.js";
import { clearSessionCookie } from "./http/session-middleware.js";
import { DomainError, toHttpError } from "./http/shared.js";
import { registerAccountRoutes } from "./routes/account-routes.js";
import { registerCoreRoutes } from "./routes/core-routes.js";
import { registerHistoryRoutes } from "./routes/history-routes.js";
import { registerSessionRoutes } from "./routes/session-routes.js";
import {
  logLoginRefused,
  logRegistrationRefused,
  logTransferRefused,
} from "./services/logger.js";

const PUBLIC_DIR = fileURLToPath(new URL("../public", import.meta.url));
const TRANSFERS_PATH = /^\/transfers\/?$/;
const ACCOUNTS_PATH = /^\/accounts\/?$/;
const SESSION_PATH = /^\/session\/?$/;

const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(new DomainError("NOT_FOUND", "Rota não encontrada."));
};

/** Erros 4xx de bibliotecas (por exemplo, caminho estático mal formado) viram NOT_FOUND. */
function isClientHttpError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const status = (error as { status?: unknown }).status;
  return typeof status === "number" && status >= 400 && status < 500;
}

/** O valor pedido, ou null quando o corpo não tinha um número em amountCents (D5). */
function requestedAmount(body: unknown): number | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }
  const value = (body as Record<string, unknown>).amountCents;
  return typeof value === "number" ? value : null;
}

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const normalized = isClientHttpError(error)
    ? new DomainError("NOT_FOUND", "Rota não encontrada.")
    : error;
  const { status, body } = toHttpError(normalized);
  // Toda resposta 401 UNAUTHENTICATED apaga o cookie (D2).
  if (body.code === "UNAUTHENTICATED") {
    clearSessionCookie(res);
  }
  // A recusa do limite de login diz em segundos quando tentar de novo (FR3.7).
  if (normalized instanceof TooManyLoginAttemptsError) {
    res.setHeader("Retry-After", String(normalized.retryAfterSeconds));
  }
  // Recusas: uma única linha de log, aqui, só com `code` (e o valor, na transferência).
  if (status !== 500 && req.method === "POST") {
    if (TRANSFERS_PATH.test(req.path)) {
      logTransferRefused(body.code, requestedAmount(req.body));
    } else if (ACCOUNTS_PATH.test(req.path)) {
      logRegistrationRefused(body.code);
    } else if (SESSION_PATH.test(req.path)) {
      logLoginRefused(body.code);
    }
  }
  res.status(status).json(body);
};

export function createApp(): express.Express {
  const app = express();
  app.disable("x-powered-by");

  // 1. Rotas da API. Rotas antigas por UUID não existem mais e caem no 404 (FR7.4).
  const api = express.Router();
  registerCoreRoutes(api);
  registerAccountRoutes(api);
  registerHistoryRoutes(api);
  registerSessionRoutes(api);
  app.use(api);

  // 2. Pasta estática, no mesmo endereço da API e sem CORS (BR4.4).
  app.use(express.static(PUBLIC_DIR));

  // 3. Qualquer outro caminho: 404 NOT_FOUND. 4. Tratamento central de erros.
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
