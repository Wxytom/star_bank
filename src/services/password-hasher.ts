import { randomInt } from "node:crypto";
import { argon2id, hash, verify } from "argon2";

/**
 * Parâmetros do Argon2id (NFR1, ADR-001): mínimos da OWASP. Uma única constante
 * serve ao hash real e ao hash simulado do login.
 */
export const PASSWORD_HASH_OPTIONS = {
  type: argon2id,
  memoryCost: 19456, // KiB (19 MiB)
  timeCost: 2,
  parallelism: 1,
  hashLength: 32,
  saltLength: 16,
} as const;

const ALPHANUMERIC =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

// Hash simulado do login (D3). Só existe depois de initPasswordHasher().
let dummyHash: string | undefined;

function randomAlphanumeric(length: number): string {
  let text = "";
  for (let index = 0; index < length; index += 1) {
    text += ALPHANUMERIC[randomInt(ALPHANUMERIC.length)];
  }
  return text;
}

/**
 * Gera o hash simulado com uma senha sorteada e descartada na hora. O servidor
 * espera esta função antes de aceitar conexões (security-design.md, seção 1).
 */
export async function initPasswordHasher(): Promise<void> {
  dummyHash = await hash(randomAlphanumeric(14), PASSWORD_HASH_OPTIONS);
}

/** Hash simulado. Nunca o gera sob demanda: sem a inicialização, é erro interno. */
export function getDummyHash(): string {
  if (dummyHash === undefined) {
    throw new Error("Verificador de senha não inicializado.");
  }
  return dummyHash;
}

/** Hash Argon2id em texto PHC, com salt aleatório de 16 bytes. */
export function hashPassword(password: string): Promise<string> {
  return hash(password, PASSWORD_HASH_OPTIONS);
}

/** Compara a senha com um hash PHC em tempo constante. Hash inválido dá false. */
export async function verifyPassword(
  passwordHash: string,
  password: string,
): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}

/** Faz o trabalho de uma verificação contra o hash simulado; o resultado é sempre false. */
export async function verifyAgainstDummy(password: string): Promise<boolean> {
  const reference = getDummyHash();
  await verifyPassword(reference, password);
  return false;
}
