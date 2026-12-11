import {
  DomainError,
  parseIdParam,
  type RequestHandler,
} from "../http/shared.js";
import { closeAccount } from "../services/account-closing-service.js";
import { findAccountById, toAccountView } from "../services/account-service.js";
import { getMyTransfer, listMyTransfers } from "../services/history-service.js";
import { findDestination } from "../services/transfer-service.js";

// Os serviços recebem só o id da conta da sessão, vindo de res.locals (FR4.5).
function sessionAccountId(locals: Record<string, unknown>): string {
  return String(locals.accountId);
}

/** GET /me (FR7.1). */
export const getMeHandler: RequestHandler = (_req, res) => {
  const account = findAccountById(sessionAccountId(res.locals));
  if (!account) {
    throw new Error("Conta da sessão não encontrada.");
  }
  res.status(200).json(toAccountView(account));
};

/** GET /me/transfers (FR7.2). */
export const listMyTransfersHandler: RequestHandler = (_req, res) => {
  res
    .status(200)
    .json({ items: listMyTransfers(sessionAccountId(res.locals)) });
};

/** GET /me/transfers/:transferId (FR7.2, FR7.4). */
export const getMyTransferHandler: RequestHandler = (req, res) => {
  const transferId = parseIdParam(String(req.params.transferId));
  res.status(200).json(getMyTransfer(sessionAccountId(res.locals), transferId));
};

/** POST /me/close (FR7.3): sem corpo; um corpo enviado é ignorado. */
export const closeMyAccountHandler: RequestHandler = (_req, res) => {
  const closed = closeAccount(sessionAccountId(res.locals));
  res.status(200).json(toAccountView(closed));
};

/** GET /destination-accounts/:accountNumber (D4). */
export const findDestinationHandler: RequestHandler = (req, res) => {
  const accountNumber = req.params.accountNumber;
  if (typeof accountNumber !== "string") {
    throw new DomainError(
      "INVALID_ACCOUNT_NUMBER",
      "Informe o número da conta com 8 dígitos.",
    );
  }
  res
    .status(200)
    .json(findDestination(sessionAccountId(res.locals), accountNumber));
};
