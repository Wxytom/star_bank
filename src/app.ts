import express from "express";
import type { ErrorRequestHandler, RequestHandler } from "express";
import { fileURLToPath } from "node:url";
import { DomainError, toHttpError } from "./http/shared.js";
import { registerAccountRoutes } from "./routes/account-routes.js";
import { registerCoreRoutes } from "./routes/core-routes.js";
import { registerHistoryRoutes } from "./routes/history-routes.js";
import { logTransferRefused } from "./services/logger.js";

const PUBLIC_DIR = fileURLToPath(new URL("../public", import.meta.url));
const TRANSFERS_PATH = /^\/transfers\/?$/;

const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(new DomainError("NOT_FOUND", "Rota não encontrada."));
};

/** Erros 4xx de bibliotecas (por exemplo, caminho estático mal formado) viram NOT_FOUND. */
function isClientHttpError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const status = (error as { status?: unknown }).status;
  return typeof status === "number" && status >= 400 && status < 500;
}

const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const normalized = isClientHttpError(error)
    ? new DomainError("NOT_FOUND", "Rota não encontrada.")
    : error;
  const { status, body } = toHttpError(normalized);
  // Recusa de POST /transfers: uma única linha, aqui, qualquer que seja o passo (NFR8.3).
  if (
    status !== 500 &&
    req.method === "POST" &&
    TRANSFERS_PATH.test(req.path)
  ) {
    logTransferRefused(body.code, req.body);
  }
  res.status(status).json(body);
};

export function createApp(): express.Express {
  const app = express();
  app.disable("x-powered-by");

  // 1. Rotas da API de U1.
  const api = express.Router();
  registerCoreRoutes(api);
  // 2. U2 e U3 acrescentam aqui só a chamada da sua função de registro:
  registerAccountRoutes(api);
  registerHistoryRoutes(api);
  app.use(api);

  // 3. Pasta estática, no mesmo endereço da API e sem CORS (BR4.4).
  app.use(express.static(PUBLIC_DIR));

  // 4. Qualquer outro caminho: 404 NOT_FOUND. 5. Tratamento central de erros.
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
