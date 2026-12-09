import { closeAccountHandler } from "../controllers/account-closing-controller.js";
import { createAccountHandler } from "../controllers/account-creation-controller.js";
import { jsonBody, type Router } from "../http/shared.js";

/** Rotas de U2: criação de contas (POST /accounts) e encerramento (POST /accounts/:id/close). */
export function registerAccountRoutes(router: Router): void {
  router.post("/accounts", jsonBody(), createAccountHandler);
  // Sem corpo: um corpo enviado é ignorado.
  router.post("/accounts/:id/close", closeAccountHandler);
}
