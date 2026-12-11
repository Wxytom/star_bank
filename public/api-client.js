// UI3: chamadas à API na mesma origem, com tempo limite de 10 segundos.

const TIMEOUT_MS = 10000;
const COMMUNICATION_FAILURE = { kind: "communication-failure" };

function isPlainObject(valor) {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

/**
 * Devolve { kind: "success", status, data },
 * { kind: "api-error", status, error, code, unauthenticated } ou { kind: "communication-failure" }.
 * `unauthenticated` é verdadeiro só na 401 UNAUTHENTICATED (sessão terminada, FR4.2);
 * a 401 INVALID_CREDENTIALS do login não conta. Uma resposta 204 (sair) é sucesso sem corpo.
 */
export async function request(method, path, { body, idempotencyKey } = {}) {
  if (
    typeof path !== "string" ||
    !path.startsWith("/") ||
    path.startsWith("//")
  ) {
    return COMMUNICATION_FAILURE;
  }

  const headers = {};
  // O cookie de sessão HttpOnly segue sozinho, na mesma origem; nada fica em cache.
  const init = {
    method,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }
  if (idempotencyKey !== undefined) {
    headers["Idempotency-Key"] = idempotencyKey;
  }

  const controller = new AbortController();
  init.signal = controller.signal;
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(path, init);
    const texto = await response.text();
    if (response.status === 204) {
      return { kind: "success", status: 204, data: {} };
    }

    let json;
    try {
      json = JSON.parse(texto);
    } catch {
      return COMMUNICATION_FAILURE;
    }
    if (!isPlainObject(json)) return COMMUNICATION_FAILURE;

    if (response.status >= 200 && response.status < 300) {
      return { kind: "success", status: response.status, data: json };
    }
    if (
      response.status >= 400 &&
      typeof json.error === "string" &&
      typeof json.code === "string"
    ) {
      return {
        kind: "api-error",
        status: response.status,
        error: json.error,
        code: json.code,
        unauthenticated:
          response.status === 401 && json.code === "UNAUTHENTICATED",
      };
    }
    return COMMUNICATION_FAILURE;
  } catch {
    return COMMUNICATION_FAILURE;
  } finally {
    clearTimeout(timer);
  }
}
