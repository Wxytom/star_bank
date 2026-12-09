import { type RequestHandler } from "../http/shared.js";
import { closeAccount } from "../services/account-closing-service.js";

export const closeAccountHandler: RequestHandler = (req, res) => {
  const account = closeAccount(String(req.params.id));
  res.status(200).json(account);
};
