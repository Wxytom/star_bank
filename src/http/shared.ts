import express from "express";
import type { RequestHandler } from "express";
import {
  DomainError,
  HTTP_STATUS_BY_CODE,
  type ErrorCode,
} from "../errors/domain-error.js";
import { isUuid, normalizeId } from "../services/uuid.js";

// Parte HTTP comum (contrato u1-http-shared). U2 e U3 usam estes tipos e funções.
export type { Router, Request, Response, RequestHandler } from "express";
export { DomainError } from "../errors/domain-error.js";
export type { ErrorCode } from "../errors/domain-error.js";

export type FieldType = "string" | "number";

export type ValidatedFields<T extends Record<string, FieldType>> = {
  [K in keyof T]: T[K] extends "string" ? string : number;
};

export interface HttpErrorResponse {
  status: number;
  body: { error: string; code: ErrorCode };
}

const BODY_LIMIT = "100kb";
const INVALID_JSON_MESSAGE =
  "O corpo da requisição precisa ser JSON válido, enviado com Content-Type application/json.";

/**
 * Exige um objeto JSON com exatamente os campos listados e os tipos indicados.
 * Campo ausente, tipo errado ou campo desconhecido lança VALIDATION_ERROR
 * nomeando o campo (FR5.3).
 */
export function validateFields<T extends Record<string, FieldType>>(
  body: unknown,
  fields: T,
): ValidatedFields<T> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new DomainError(
      "VALIDATION_ERROR",
      "O corpo da requisição precisa ser um objeto JSON.",
    );
  }
  const record = body as Record<string, unknown>;
  for (const [name, type] of Object.entries(fields)) {
    if (!Object.hasOwn(record, name)) {
      throw new DomainError(
        "VALIDATION_ERROR",
        `O campo ${name} é obrigatório.`,
      );
    }
    if (typeof record[name] !== type) {
      const expected = type === "string" ? "um texto" : "um número";
      throw new DomainError(
        "VALIDATION_ERROR",
        `O campo ${name} precisa ser ${expected}.`,
      );
    }
  }
  for (const name of Object.keys(record)) {
    if (!Object.hasOwn(fields, name)) {
      throw new DomainError(
        "VALIDATION_ERROR",
        `O campo ${name.slice(0, 100)} não é aceito.`,
      );
    }
  }
  return record as ValidatedFields<T>;
}

/** Devolve o UUID do caminho em minúsculas; senão lança INVALID_ID (FR1.7). */
export function parseIdParam(value: string): string {
  if (!isUuid(value)) {
    throw new DomainError("INVALID_ID", "O id informado não é um UUID válido.");
  }
  return normalizeId(value);
}

const MAX_ERROR_NAME_LENGTH = 50;
const MAX_STACK_FRAMES = 10;
// Formatos aceitos de linha de pilha: "at nome (arquivo:linha:coluna)" e "at arquivo:linha:coluna".
const FRAME_WITH_NAME = /^at [^\s()][^()]* \([^()]+:\d+:\d+\)$/;
const FRAME_WITHOUT_NAME = /^at [^()\s][^()]*:\d+:\d+$/;

/** Até 10 linhas `at ...` de formato aceito, sem a mensagem do erro. */
function safeFrames(error: Error): string[] {
  const stack = typeof error.stack === "string" ? error.stack : "";
  const message = typeof error.message === "string" ? error.message : "";
  // A mensagem pode ter várias linhas e texto que imita uma linha de pilha:
  // só vale o que vem depois dela.
  const messageAt = message === "" ? -1 : stack.indexOf(message);
  const rest =
    messageAt >= 0
      ? stack.slice(messageAt + message.length)
      : stack.slice(stack.indexOf("\n") + 1);
  const frames: string[] = [];
  for (const line of rest.split("\n")) {
    const trimmed = line.trim();
    if (FRAME_WITH_NAME.test(trimmed) || FRAME_WITHOUT_NAME.test(trimmed)) {
      frames.push(trimmed);
      if (frames.length === MAX_STACK_FRAMES) break;
    }
  }
  return frames;
}

/**
 * Registra um erro inesperado numa única linha de campos fechados (NFR5,
 * security-design.md seção 4): `code`, `name` e `frames`. Nunca a mensagem, a
 * `cause`, o corpo, os cabeçalhos nem a URL.
 */
export function logInternalError(error: unknown): void {
  const isError = error instanceof Error;
  const name =
    isError && typeof error.name === "string"
      ? error.name.slice(0, MAX_ERROR_NAME_LENGTH)
      : "unknown";
  const frames = isError ? safeFrames(error) : [];
  console.error(
    `Erro interno ${JSON.stringify({ code: "INTERNAL_ERROR", name, frames })}`,
  );
}

/**
 * Erro de domínio vira o status da tabela de erros e o corpo { error, code }.
 * Qualquer outro erro vira 500 INTERNAL_ERROR sem detalhes internos, e só o
 * nome e as linhas de pilha vão para console.error (FR5.5, NFR5).
 */
export function toHttpError(error: unknown): HttpErrorResponse {
  if (error instanceof DomainError) {
    return {
      status: HTTP_STATUS_BY_CODE[error.code],
      body: { error: error.message, code: error.code },
    };
  }
  logInternalError(error);
  return {
    status: 500,
    body: { error: "Erro interno do servidor.", code: "INTERNAL_ERROR" },
  };
}

/**
 * Leitor de corpo JSON, instalado só nas rotas POST da API (NFR5.2): exige
 * Content-Type application/json, limite de 100 kB e qualquer erro de leitura
 * vira INVALID_JSON. O corpo é lido como texto e convertido aqui, porque o
 * leitor JSON do Express 5 entrega um corpo vazio como {}: assim, um corpo
 * vazio (ou só com espaços) também vira INVALID_JSON. JSON válido que não é
 * objeto (123, null, []) passa e cai em VALIDATION_ERROR.
 */
export function jsonBody(): RequestHandler {
  const reader = express.text({
    limit: BODY_LIMIT,
    type: "application/json",
  });
  return function readJsonBody(req, res, next) {
    if (!req.is("application/json")) {
      next(new DomainError("INVALID_JSON", INVALID_JSON_MESSAGE));
      return;
    }
    reader(req, res, (readError?: unknown) => {
      const raw: unknown = req.body;
      if (readError || typeof raw !== "string" || raw.trim() === "") {
        next(new DomainError("INVALID_JSON", INVALID_JSON_MESSAGE));
        return;
      }
      try {
        req.body = JSON.parse(raw);
      } catch {
        next(new DomainError("INVALID_JSON", INVALID_JSON_MESSAGE));
        return;
      }
      next();
    });
  };
}
