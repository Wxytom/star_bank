// Apoio de verificação manual (US5.2, FR9.3): 100 POST /transfers ao mesmo tempo,
// com contas fictícias criadas aqui pela API e sessões próprias.
// Uso: com a API rodando, `npm run check:concurrency`. Variável opcional: PORT.
import { randomUUID } from "node:crypto";

const BASE_URL = `http://127.0.0.1:${process.env.PORT ?? "3000"}`;
const REQUESTS = 100;
const AMOUNT_CENTS = 10;
const ACCOUNTS = 3;
const INITIAL_BALANCE_CENTS = 100_000;
// Senha fictícia da regra do cadastro (12 a 64 caracteres e um símbolo), só para esta simulação local.
// O roteiro faz só 3 logins, longe do limite de 5 falhas por número e de 20 tentativas por minuto.
const PASSWORD = "frase de teste do caixa!";

interface AccountView {
  accountNumber: string;
  balanceCents: number;
}

interface TransferView {
  direction: "sent" | "received";
}

interface Player {
  accountNumber: string;
  cookie: string;
}

async function createPlayer(index: number): Promise<Player> {
  const created = await fetch(`${BASE_URL}/accounts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      holderName: `Conta fictícia ${index + 1}`,
      initialBalanceCents: INITIAL_BALANCE_CENTS,
      password: PASSWORD,
      passwordConfirmation: PASSWORD,
    }),
  });
  if (created.status !== 201) {
    throw new Error(`Cadastro falhou com status ${created.status}.`);
  }
  const account = (await created.json()) as AccountView;

  const login = await fetch(`${BASE_URL}/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      accountNumber: account.accountNumber,
      password: PASSWORD,
    }),
  });
  if (login.status !== 200) {
    throw new Error(`Login falhou com status ${login.status}.`);
  }
  // Só o par nome=valor do Set-Cookie volta ao servidor.
  const setCookie = login.headers.getSetCookie()[0] ?? "";
  const cookie = setCookie.split(";")[0] ?? "";
  if (!cookie.startsWith("sb_session=")) {
    throw new Error("O login não devolveu o cookie de sessão.");
  }
  return { accountNumber: account.accountNumber, cookie };
}

async function getJson<T>(player: Player, path: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { Cookie: player.cookie },
  });
  if (response.status !== 200) {
    throw new Error(`GET ${path} deu status ${response.status}.`);
  }
  return (await response.json()) as T;
}

async function balances(players: Player[]): Promise<AccountView[]> {
  return Promise.all(players.map((p) => getJson<AccountView>(p, "/me")));
}

async function sentCount(players: Player[]): Promise<number> {
  let total = 0;
  for (const player of players) {
    const { items } = await getJson<{ items: TransferView[] }>(
      player,
      "/me/transfers",
    );
    total += items.filter((item) => item.direction === "sent").length;
  }
  return total;
}

function sum(accounts: AccountView[]): bigint {
  return accounts.reduce((total, a) => total + BigInt(a.balanceCents), 0n);
}

async function main(): Promise<void> {
  const players = await Promise.all(
    Array.from({ length: ACCOUNTS }, (_, index) => createPlayer(index)),
  );
  const accountsBefore = await balances(players);
  const sentBefore = await sentCount(players);
  const sumBefore = sum(accountsBefore);

  const started = performance.now();
  const statuses = await Promise.all(
    Array.from({ length: REQUESTS }, async (_, index) => {
      const from = players[index % players.length] as Player;
      const others = players.filter((p) => p !== from);
      const to = others[index % others.length] as Player;
      const response = await fetch(`${BASE_URL}/transfers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": randomUUID(),
          Cookie: from.cookie,
        },
        body: JSON.stringify({
          toAccountNumber: to.accountNumber,
          amountCents: AMOUNT_CENTS,
        }),
      });
      return response.status;
    }),
  );
  const elapsedMs = performance.now() - started;

  const accountsAfter = await balances(players);
  const sentAfter = await sentCount(players);
  const sumAfter = sum(accountsAfter);
  const created = statuses.filter((status) => status === 201).length;
  const newTransfers = sentAfter - sentBefore;
  const noNegative = accountsAfter.every((a) => a.balanceCents >= 0);

  console.log(`Soma dos saldos antes:  ${sumBefore}`);
  console.log(`Soma dos saldos depois: ${sumAfter}`);
  console.log(`Soma igual: ${sumBefore === sumAfter ? "SIM" : "NÃO"}`);
  console.log(`Nenhum saldo negativo: ${noNegative ? "SIM" : "NÃO"}`);
  console.log(`Respostas 201: ${created} de ${REQUESTS}`);
  console.log(`Transferências novas no extrato: ${newTransfers}`);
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
