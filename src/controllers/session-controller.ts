import {
  clearSessionCookie,
  parseSessionCookie,
  writeSessionCookie,
} from "../http/session-middleware.js";
import { validateFields, type RequestHandler } from "../http/shared.js";
import { toAccountView } from "../services/account-service.js";
import { login } from "../services/auth-service.js";
import { deleteSession } from "../services/session-service.js";

/** POST /session (D2, D3): entrar. Corpo estrutural inválido dá 400; o resto, 401 genérico. */
export const loginHandler: RequestHandler = async (req, res) => {
  const body = validateFields(req.body, {
    accountNumber: "string",
    password: "string",
  });
  const { account, sessionId } = await login(
    body.accountNumber,
    body.password,
    parseSessionCookie(req.headers.cookie),
  );
  writeSessionCookie(res, sessionId);
  res.status(200).json(toAccountView(account));
};

/** DELETE /session (FR4.3): apaga a sessão no servidor e o cookie no navegador. */
export const logoutHandler: RequestHandler = (_req, res) => {
  deleteSession(String(res.locals.sessionId));
  clearSessionCookie(res);
  res.status(204).end();
};
