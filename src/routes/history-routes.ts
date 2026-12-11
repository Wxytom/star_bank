import {
  getMyTransferHandler,
  listMyTransfersHandler,
} from "../controllers/me-controller.js";
import { noStore, requireSession } from "../http/session-middleware.js";
import type { Router } from "../http/shared.js";

/** Consultas do extrato da conta da sessão (só leitura). */
export function registerHistoryRoutes(router: Router): void {
  router.get("/me/transfers", noStore, requireSession, listMyTransfersHandler);
  router.get(
    "/me/transfers/:transferId",
    noStore,
    requireSession,
    getMyTransferHandler,
  );
}
