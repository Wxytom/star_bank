import { randomBytes } from "node:crypto";

/** 15 minutos sem uso (FR4.4, A6). */
export const SESSION_IDLE_MS = 15 * 60 * 1000;
/** 8 horas desde o login, mesmo com uso contínuo (FR4.4, A6). */
export const SESSION_MAX_MS = 8 * 60 * 60 * 1000;
/** 43 caracteres base64url: 32 bytes aleatórios (NFR2). */
export const SESSION_ID_PATTERN = /^[A-Za-z0-9_-]{43}$/;

interface SessionRecord {
  readonly accountId: string;
  readonly createdAt: number; // milissegundos; nunca muda
  lastUsedAt: number; // milissegundos
}

// As duas estruturas mudam sempre juntas, em código síncrono (security-design, seção 2).
const sessions = new Map<string, SessionRecord>();
const sessionByAccount = new Map<string, string>();

function randomSessionId(): string {
  return randomBytes(32).toString("base64url");
}

let now: () => number = Date.now;
let generateId: () => string = randomSessionId;

/** Troca o relógio (só testes). Sem argumento, restaura Date.now. */
export function setSessionClock(clock?: () => number): void {
  now = clock ?? Date.now;
}

/** Troca o gerador do identificador (só testes). Sem argumento, restaura o padrão. */
export function setSessionIdGenerator(generator?: () => string): void {
  generateId = generator ?? randomSessionId;
}

/** Esvazia a tabela de sessões (início da aplicação e testes). */
export function resetSessionStore(): void {
  sessions.clear();
  sessionByAccount.clear();
}

/** Apaga a sessão das duas estruturas. Sem efeito se ela não existe. */
export function deleteSession(sessionId: string): void {
  const record = sessions.get(sessionId);
  if (!record) return;
  sessions.delete(sessionId);
  if (sessionByAccount.get(record.accountId) === sessionId) {
    sessionByAccount.delete(record.accountId);
  }
}

/** Apaga a sessão atual da conta, se houver (FR4.6). */
export function deleteSessionOfAccount(accountId: string): void {
  const sessionId = sessionByAccount.get(accountId);
  if (sessionId !== undefined) deleteSession(sessionId);
}

function isExpired(record: SessionRecord, at: number): boolean {
  return (
    at - record.lastUsedAt >= SESSION_IDLE_MS ||
    at - record.createdAt >= SESSION_MAX_MS
  );
}

/** Apaga todas as sessões vencidas, para que sessões abandonadas não se acumulem. */
export function purgeExpired(): void {
  const at = now();
  for (const [sessionId, record] of sessions) {
    if (isExpired(record, at)) deleteSession(sessionId);
  }
}

/** Cria a sessão da conta e devolve o identificador. Uma sessão só por conta. */
export function createSession(accountId: string): string {
  purgeExpired();
  deleteSessionOfAccount(accountId);
  const sessionId = generateId();
  const at = now();
  sessions.set(sessionId, { accountId, createdAt: at, lastUsedAt: at });
  sessionByAccount.set(accountId, sessionId);
  return sessionId;
}

function lookup(sessionId: string, touch: boolean): string | undefined {
  const record = sessions.get(sessionId);
  if (!record) return undefined;
  const at = now();
  if (isExpired(record, at)) {
    deleteSession(sessionId);
    return undefined;
  }
  if (touch) record.lastUsedAt = at;
  return record.accountId;
}

/** Valida a sessão e renova o tempo sem uso. Devolve o id da conta ou undefined. */
export function validateAndTouch(sessionId: string): string | undefined {
  return lookup(sessionId, true);
}

/** Mesma validade, sem renovar (só a revalidação de POST /transfers usa). */
export function revalidate(sessionId: string): string | undefined {
  return lookup(sessionId, false);
}
