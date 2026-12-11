import { createAccountHandler } from "../controllers/account-creation-controller.js";
import { closeMyAccountHandler } from "../controllers/me-controller.js";
import { noStore, requireSession } from "../http/session-middleware.js";
import { jsonBody, type Router } from "../http/shared.js";

/** Cadastro público (POST /accounts) e encerramento da conta da sessão (POST /me/close). */
export function registerAccountRoutes(router: Router): void {
  router.post("/accounts", jsonBody(), createAccountHandler);
  // Sem corpo: um corpo enviado é ignorado.
  router.post("/me/close", noStore, requireSession, closeMyAccountHandler);
}
