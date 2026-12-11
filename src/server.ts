import { createApp } from "./app.js";
import { parsePort } from "./config/port.js";
import { logInternalError } from "./http/shared.js";
import { initPasswordHasher } from "./services/password-hasher.js";

const HOST = "127.0.0.1";

async function start(): Promise<void> {
  let port: number;
  try {
    port = parsePort(process.env.PORT);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }

  // O hash simulado do login existe antes de qualquer conexão (security-design, seção 1).
  try {
    await initPasswordHasher();
  } catch (error) {
    logInternalError(error);
    process.exit(1);
  }

  const server = createApp().listen(port, HOST, () => {
    console.log(`Servidor escutando em http://${HOST}:${port}`);
  });
  server.on("error", (error) => {
    console.error(`Falha ao iniciar o servidor: ${error.message}`);
    process.exit(1);
  });
}

void start();
