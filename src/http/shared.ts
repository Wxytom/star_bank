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

/**
 * Erro de domínio vira o status da tabela de erros e o corpo { error, code }.
 * Qualquer outro erro vira 500 INTERNAL_ERROR sem detalhes internos, e a causa
 * vai para console.error (FR5.5, NFR8.2).
 */
export function toHttpError(error: unknown): HttpErrorResponse {
  if (error instanceof DomainError) {
    return {
      status: HTTP_STATUS_BY_CODE[error.code],
      body: { error: error.message, code: error.code },
    };
  }
  const detail =
    error instanceof Error ? (error.stack ?? error.message) : String(error);
  console.error(`INTERNAL_ERROR ${detail}`);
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
  return (req, res, next) => {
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
