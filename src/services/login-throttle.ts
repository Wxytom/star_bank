// Limite temporário de tentativas de login (FR3, ADR-001 de security-design.md).
// Cada tentativa reserva uma falha antes do Argon2id e a confirma ou desfaz
// depois. Tudo em memória, síncrono e sem log.

export const PER_NUMBER_LIMIT = 5;
export const PER_NUMBER_WINDOW_MS = 15 * 60 * 1000;
export const GLOBAL_LIMIT = 20;
export const GLOBAL_WINDOW_MS = 60 * 1000;
export const MAX_ENTRIES = 10000;

const ACCOUNT_NUMBER_PATTERN = /^[0-9]{8}$/;

/** `failures` inclui as reservas ainda abertas. */
interface Counter {
  readonly windowId: number;
  readonly windowStart: number;
  failures: number;
}

export interface Ticket {
  readonly number?: { readonly key: string; readonly windowId: number };
  readonly global: { readonly windowId: number };
  settled: boolean;
}

export type Outcome = "failure" | "success" | "error";

export type Reservation =
  | { readonly blocked: true; readonly retryAfterSeconds: number }
  | { readonly blocked: false; readonly ticket: Ticket };

// A ordem de inserção do mapa é a ordem de `windowStart`: uma entrada só nasce
// quando a janela começa, e a vencida é apagada antes de qualquer recriação.
const byNumber = new Map<string, Counter>();
let globalCounter: Counter | undefined;
let nextWindowId = 1;
let clock: () => number = Date.now;
let capacity = MAX_ENTRIES;

/** Troca o relógio (só testes). Sem argumento, restaura. */
export function setThrottleClock(custom?: () => number): void {
  clock = custom ?? Date.now;
}

/** Troca a capacidade da tabela por número (só testes). Sem argumento, restaura. */
export function setThrottleCapacity(custom?: number): void {
  capacity = custom ?? MAX_ENTRIES;
}

/** Zera todos os contadores (só testes). */
export function resetLoginThrottle(): void {
  byNumber.clear();
  globalCounter = undefined;
}

function newCounter(now: number): Counter {
  const counter: Counter = {
    windowId: nextWindowId,
    windowStart: now,
    failures: 0,
  };
  nextWindowId += 1;
  return counter;
}

function isNumberLocked(counter: Counter): boolean {
  return counter.failures >= PER_NUMBER_LIMIT;
}

function removeExpired(now: number): void {
  for (const [key, counter] of byNumber) {
    if (now < counter.windowStart + PER_NUMBER_WINDOW_MS) break;
    byNumber.delete(key);
  }
  if (
    globalCounter !== undefined &&
    now >= globalCounter.windowStart + GLOBAL_WINDOW_MS
  ) {
    globalCounter = undefined;
  }
}

/** Abre espaço para uma entrada nova; falso quando todas estão travadas. */
function makeRoom(): boolean {
  if (byNumber.size < capacity) return true;
  for (const [key, counter] of byNumber) {
    if (!isNumberLocked(counter)) {
      byNumber.delete(key);
      return true;
    }
  }
  return false;
}

function toSeconds(ms: number): number {
  return Math.max(1, Math.ceil(ms / 1000));
}

/**
 * Checa o limite e, se livre, reserva uma falha por número (quando o número
 * tem 8 dígitos e há lugar) e uma no global. Bloqueada, não reserva nada.
 */
export function reserveLoginAttempt(accountNumber: string): Reservation {
  const now = clock();
  removeExpired(now);

  const key = ACCOUNT_NUMBER_PATTERN.test(accountNumber)
    ? accountNumber
    : undefined;
  const entry = key === undefined ? undefined : byNumber.get(key);

  let waitMs = 0;
  if (entry !== undefined && isNumberLocked(entry)) {
    waitMs = Math.max(waitMs, entry.windowStart + PER_NUMBER_WINDOW_MS - now);
  }
  if (globalCounter !== undefined && globalCounter.failures >= GLOBAL_LIMIT) {
    waitMs = Math.max(waitMs, globalCounter.windowStart + GLOBAL_WINDOW_MS - now);
  }
  if (waitMs > 0) {
    return { blocked: true, retryAfterSeconds: toSeconds(waitMs) };
  }

  let numberPart: Ticket["number"];
  if (key !== undefined) {
    let counter = entry;
    if (counter === undefined && makeRoom()) {
      counter = newCounter(now);
      byNumber.set(key, counter);
    }
    if (counter !== undefined) {
      counter.failures += 1;
      numberPart = { key, windowId: counter.windowId };
    }
  }
  globalCounter ??= newCounter(now);
  globalCounter.failures += 1;

  const ticket: Ticket = {
    ...(numberPart === undefined ? {} : { number: numberPart }),
    global: { windowId: globalCounter.windowId },
    settled: false,
  };
  return { blocked: false, ticket };
}

/**
 * Liquida uma reserva, uma única vez. Cada lado só muda se a entrada e a
 * janela ainda forem as do ticket; uma liquidação antiga nunca altera uma
 * janela nova.
 */
export function settleLoginAttempt(ticket: Ticket, outcome: Outcome): void {
  if (ticket.settled) return;
  ticket.settled = true;
  if (outcome === "failure") return;

  if (ticket.number !== undefined) {
    const entry = byNumber.get(ticket.number.key);
    if (entry !== undefined && entry.windowId === ticket.number.windowId) {
      if (outcome === "success") {
        byNumber.delete(ticket.number.key);
      } else {
        entry.failures -= 1;
        if (entry.failures <= 0) byNumber.delete(ticket.number.key);
      }
    }
  }
  if (
    globalCounter !== undefined &&
    globalCounter.windowId === ticket.global.windowId
  ) {
    globalCounter.failures -= 1;
    if (globalCounter.failures <= 0) globalCounter = undefined;
  }
}
