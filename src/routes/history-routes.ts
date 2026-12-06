import {
  getTransferHandler,
  listAccountTransfersHandler,
} from "../controllers/history-controller.js";
import type { Router } from "../http/shared.js";

/** Rotas de U3: consultas do histórico (só leitura). */
export function registerHistoryRoutes(router: Router): void {
  router.get("/transfers/:id", getTransferHandler);
  router.get("/accounts/:id/transfers", listAccountTransfersHandler);
}
