import type { Transfer } from "../models/transfer.js";

const MAX_TEXT_LENGTH = 100;

function clip(value: string): string {
  return value.length > MAX_TEXT_LENGTH
    ? value.slice(0, MAX_TEXT_LENGTH)
    : value;
}

/** Linha de transferência concluída (NFR8.1). Nunca inclui a Idempotency-Key. */
export function logTransferCompleted(transfer: Transfer): void {
  console.log(
    `Transferência concluída ${JSON.stringify({
      id: transfer.id,
      fromAccountId: transfer.fromAccountId,
      toAccountId: transfer.toAccountId,
      amountCents: transfer.amountCents,
    })}`,
  );
}

/**
 * Linha de transferência recusada (NFR8.3): lista fechada de campos. Os campos
 * do pedido só entram quando chegaram com o tipo certo; textos cortados em
 * 100 caracteres. A Idempotency-Key e o corpo bruto nunca são registrados.
 */
export function logTransferRefused(code: string, body: unknown): void {
  const entry: Record<string, string | number> = { code };
  if (typeof body === "object" && body !== null && !Array.isArray(body)) {
    const fields = body as Record<string, unknown>;
    if (typeof fields.fromAccountId === "string") {
      entry.fromAccountId = clip(fields.fromAccountId);
    }
    if (typeof fields.toAccountId === "string") {
      entry.toAccountId = clip(fields.toAccountId);
    }
    if (typeof fields.amountCents === "number") {
      entry.amountCents = fields.amountCents;
    }
  }
  console.warn(`Transferência recusada ${JSON.stringify(entry)}`);
}
