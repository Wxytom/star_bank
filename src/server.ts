import { createApp } from "./app.js";
import { parsePort } from "./config/port.js";

const HOST = "127.0.0.1";

function start(): void {
  let port: number;
  try {
    port = parsePort(process.env.PORT);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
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

start();
