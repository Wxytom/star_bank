import { validateFields, type RequestHandler } from "../http/shared.js";
import { createAccount } from "../services/account-creation-service.js";
import { toAccountView } from "../services/account-service.js";

/** POST /accounts (D8): cadastro público; não abre sessão nem envia Set-Cookie (FR2.8). */
export const createAccountHandler: RequestHandler = async (req, res) => {
  const body = validateFields(req.body, {
    holderName: "string",
    initialBalanceCents: "number",
    password: "string",
    passwordConfirmation: "string",
  });
  const account = await createAccount(body);
  res.status(201).json(toAccountView(account));
};
