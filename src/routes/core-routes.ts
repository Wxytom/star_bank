import {
  findDestinationHandler,
  getMeHandler,
} from "../controllers/me-controller.js";
import { createTransferHandler } from "../controllers/transfer-controller.js";
import { noStore, requireSession } from "../http/session-middleware.js";
import { jsonBody, type Router } from "../http/shared.js";

/**
 * Conta da sessão, busca de destino e transferência. Ordem das peças (D1):
 * noStore, requireSession, jsonBody (só com corpo), regras.
 */
export function registerCoreRoutes(router: Router): void {
  router.get("/me", noStore, requireSession, getMeHandler);
  router.get(
    "/destination-accounts/:accountNumber",
    noStore,
    requireSession,
    findDestinationHandler,
  );
  router.post(
    "/transfers",
    noStore,
    requireSession,
    jsonBody(),
    createTransferHandler,
  );
}
