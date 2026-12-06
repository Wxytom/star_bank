import {
  getAccountHandler,
  listAccountsHandler,
} from "../controllers/account-controller.js";
import {
  createTransferHandler,
  listTransfersHandler,
} from "../controllers/transfer-controller.js";
import { jsonBody, type Router } from "../http/shared.js";

/** Rotas de U1: contas (GET) e transferências (GET e POST). */
export function registerCoreRoutes(router: Router): void {
  router.get("/accounts", listAccountsHandler);
  router.get("/accounts/:id", getAccountHandler);
  router.post("/transfers", jsonBody(), createTransferHandler);
  router.get("/transfers", listTransfersHandler);
}
