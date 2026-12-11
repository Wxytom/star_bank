import { DomainError } from "../errors/domain-error.js";
import {
  findTransferById,
  listTransfers,
  toTransferView,
  type TransferView,
} from "./transfer-service.js";
import { normalizeId } from "./uuid.js";

function notFound(): DomainError {
  return new DomainError("TRANSFER_NOT_FOUND", "Transferência não encontrada.");
}

/**
 * Detalhe de uma transferência de que a conta da sessão faz parte (FR7.2, FR7.4).
 * Uma transferência de outras contas dá o mesmo erro de uma inexistente.
 */
export function getMyTransfer(
  accountId: string,
  transferId: string,
): TransferView {
  const found = findTransferById(transferId);
  const me = normalizeId(accountId);
  if (!found || (found.fromAccountId !== me && found.toAccountId !== me)) {
    throw notFound();
  }
  return toTransferView(found, me);
}

/** Extrato da conta da sessão (enviadas e recebidas), a mais recente primeiro. */
export function listMyTransfers(accountId: string): readonly TransferView[] {
  const me = normalizeId(accountId);
  return listTransfers()
    .filter((item) => item.fromAccountId === me || item.toAccountId === me)
    .map((item) => toTransferView(item, me));
}
