import {
  DomainError,
  parseIdParam,
  type RequestHandler,
} from "../http/shared.js";
import { findAccountById, listAccounts } from "../services/account-service.js";

export const listAccountsHandler: RequestHandler = (_req, res) => {
  res.status(200).json({ items: listAccounts() });
};

export const getAccountHandler: RequestHandler = (req, res) => {
  const id = parseIdParam(String(req.params.id));
  const account = findAccountById(id);
  if (!account) {
    throw new DomainError("ACCOUNT_NOT_FOUND", "Conta não encontrada.");
  }
  res.status(200).json(account);
};
