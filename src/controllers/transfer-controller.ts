import {
  DomainError,
  validateFields,
  type RequestHandler,
} from "../http/shared.js";
import { listTransfers, transfer } from "../services/transfer-service.js";

const MAX_KEY_LENGTH = 255;

export const createTransferHandler: RequestHandler = (req, res) => {
  // Passo 2: campos e tipos.
  const fields = validateFields(req.body, {
    fromAccountId: "string",
    toAccountId: "string",
    amountCents: "number",
  });

  // Passo 3: Idempotency-Key obrigatória, de 1 a 255 caracteres.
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

  // Passos 4 a 6 ficam no serviço (função síncrona).
  const created = transfer({ idempotencyKey: key, ...fields });
  res.status(201).json(created);
};

export const listTransfersHandler: RequestHandler = (_req, res) => {
  res.status(200).json({ items: listTransfers() });
};
