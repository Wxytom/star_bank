import { validateFields, type RequestHandler } from "../http/shared.js";
import { createAccount } from "../services/account-creation-service.js";

export const createAccountHandler: RequestHandler = (req, res) => {
  const body = validateFields(req.body, {
    holderName: "string",
    initialBalanceCents: "number",
  });
  const account = createAccount(body);
  res.status(201).json(account);
};
