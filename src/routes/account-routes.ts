import { createAccountHandler } from "../controllers/account-creation-controller.js";
import { jsonBody, type Router } from "../http/shared.js";

/** Rotas de U2: criação de contas (POST /accounts). */
export function registerAccountRoutes(router: Router): void {
  router.post("/accounts", jsonBody(), createAccountHandler);
}
