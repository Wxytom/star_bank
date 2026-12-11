import {
  DomainError,
  validateFields,
  type RequestHandler,
} from "../http/shared.js";
import { unauthenticated } from "../http/session-middleware.js";
import { revalidate } from "../services/session-service.js";
import { toTransferView, transfer } from "../services/transfer-service.js";

const MAX_KEY_LENGTH = 255;

/** POST /transfers (D5): a origem vem só da sessão, nunca do corpo (FR6.1). */
export const createTransferHandler: RequestHandler = (req, res) => {
  // Campos e tipos: um campo de origem cai aqui como campo não aceito.
  const fields = validateFields(req.body, {
    toAccountNumber: "string",
    amountCents: "number",
  });
  // Idempotency-Key obrigatória, de 1 a 255 caracteres.
  const key = req.header("Idempotency-Key");
  if (key === undefined) {
    throw new DomainError(
      "IDEMPOTENCY_KEY_REQUIRED",
      "O cabeçalho Idempotency-Key é obrigatório.",
    );
  }
  if (key.length < 1 || key.length > MAX_KEY_LENGTH) {
    throw new DomainError(
      "VALIDATION_ERROR",
      "O cabeçalho Idempotency-Key precisa ter de 1 a 255 caracteres.",
    );
  }
  // O corpo foi lido de forma assíncrona: a sessão pode ter sido apagada nesse meio
  // tempo. A revalidação (sem renovar), a transferência e a resposta ficam no mesmo
  // bloco síncrono, sem `await` entre elas (security-design, seção 3).
  const accountId = revalidate(String(res.locals.sessionId));
  if (accountId === undefined) {
    throw unauthenticated();
  }
  const created = transfer({
    idempotencyKey: key,
    fromAccountId: accountId,
    toAccountNumber: fields.toAccountNumber,
    amountCents: fields.amountCents,
  });
  res.status(201).json(toTransferView(created, accountId));
};
