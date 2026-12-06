import { parseIdParam, type RequestHandler } from "../http/shared.js";
import {
  getTransfer,
  listAccountTransfers,
} from "../services/history-service.js";

export const getTransferHandler: RequestHandler = (req, res) => {
  const id = parseIdParam(String(req.params.id));
  res.status(200).json(getTransfer(id));
};

export const listAccountTransfersHandler: RequestHandler = (req, res) => {
  const id = parseIdParam(String(req.params.id));
  res.status(200).json({ items: listAccountTransfers(id) });
};
