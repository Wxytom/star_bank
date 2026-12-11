import {
  loginHandler,
  logoutHandler,
} from "../controllers/session-controller.js";
import { noStore, requireSession } from "../http/session-middleware.js";
import { jsonBody, type Router } from "../http/shared.js";

/** Login (POST /session) e sair (DELETE /session). */
export function registerSessionRoutes(router: Router): void {
  router.post("/session", noStore, jsonBody(), loginHandler);
  router.delete("/session", noStore, requireSession, logoutHandler);
}
