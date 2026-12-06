// Apoio de verificação manual (US5.2): 100 POST /transfers ao mesmo tempo.
// Uso: com a API rodando, `npm run check:concurrency`. Variável opcional: PORT.
import { randomUUID } from "node:crypto";

const BASE_URL = `http://127.0.0.1:${process.env.PORT ?? "3000"}`;
const REQUESTS = 100;
const AMOUNT_CENTS = 10;

interface AccountItem {
  id: string;
  balanceCents: number;
}

async function getItems<T>(path: string): Promise<T[]> {
  const response = await fetch(`${BASE_URL}${path}`);
  const data = (await response.json()) as { items: T[] };
  return data.items;
}

function sumBalances(accounts: AccountItem[]): bigint {
  return accounts.reduce((sum, a) => sum + BigInt(a.balanceCents), 0n);
}

async function main(): Promise<void> {
  const accountsBefore = await getItems<AccountItem>("/accounts");
  const transfersBefore = await getItems<unknown>("/transfers");
  const sumBefore = sumBalances(accountsBefore);

  // Origens com saldo: as contas de exemplo com saldo suficiente para todos os envios.
  const sources = accountsBefore.filter(
    (a) => a.balanceCents >= AMOUNT_CENTS * REQUESTS,
  );
  if (sources.length === 0 || accountsBefore.length < 2) {
    throw new Error("Não há contas de exemplo suficientes para o roteiro.");
  }

  const started = performance.now();
  const statuses = await Promise.all(
    Array.from({ length: REQUESTS }, async (_, index) => {
      const from = sources[index % sources.length];
      const candidates = accountsBefore.filter((a) => a.id !== from.id);
      const to = candidates[index % candidates.length];
      const response = await fetch(`${BASE_URL}/transfers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": randomUUID(),
        },
        body: JSON.stringify({
          fromAccountId: from.id,
          toAccountId: to.id,
          amountCents: AMOUNT_CENTS,
        }),
      });
      return response.status;
    }),
  );
  const elapsedMs = performance.now() - started;

  const accountsAfter = await getItems<AccountItem>("/accounts");
  const transfersAfter = await getItems<unknown>("/transfers");
  const sumAfter = sumBalances(accountsAfter);
  const created = statuses.filter((status) => status === 201).length;
  const newTransfers = transfersAfter.length - transfersBefore.length;
  const noNegative = accountsAfter.every((a) => a.balanceCents >= 0);

  console.log(`Soma dos saldos antes:  ${sumBefore}`);
  console.log(`Soma dos saldos depois: ${sumAfter}`);
  console.log(`Soma igual: ${sumBefore === sumAfter ? "SIM" : "NÃO"}`);
  console.log(`Nenhum saldo negativo: ${noNegative ? "SIM" : "NÃO"}`);
  console.log(`Respostas 201: ${created} de ${REQUESTS}`);
  console.log(`Transferências novas no histórico: ${newTransfers}`);
  console.log(
    `Transferências novas = respostas 201: ${newTransfers === created ? "SIM" : "NÃO"}`,
  );
  console.log(`Tempo total: ${elapsedMs.toFixed(0)} ms`);

  if (sumBefore !== sumAfter || !noNegative || newTransfers !== created) {
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error(
    `Falha no roteiro (a API está rodando em ${BASE_URL}?):`,
    error instanceof Error ? error.message : error,
  );
  process.exitCode = 1;
});
