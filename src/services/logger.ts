import type { Transfer } from "../models/transfer.js";

// Lista fechada de pontos de log (observability-design.md). Cada linha monta um
// objeto só com os campos da tabela: nunca senha, hash, sessão, Idempotency-Key,
// número de conta nem UUID de conta.

/** Transferência concluída: só o `id` da transferência e o valor. */
export function logTransferCompleted(transfer: Transfer): void {
  console.log(
    `Transferência concluída ${JSON.stringify({
      id: transfer.id,
      amountCents: transfer.amountCents,
    })}`,
  );
}

/** Transferência recusada (D5): exatamente `code` e `amountCents` (ou null). */
export function logTransferRefused(
  code: string,
  amountCents: number | null,
): void {
  console.warn(
    `Transferência recusada ${JSON.stringify({ code, amountCents })}`,
  );
}

/** Cadastro recusado: só o `code`. */
export function logRegistrationRefused(code: string): void {
  console.warn(`Cadastro recusado ${JSON.stringify({ code })}`);
}

/** Login recusado: só o `code`. */
export function logLoginRefused(code: string): void {
  console.warn(`Login recusado ${JSON.stringify({ code })}`);
}
