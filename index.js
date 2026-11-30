import { once } from "node:events";
import { fileURLToPath } from "node:url";
import Server from "./src/server/config.js";
import router from "./src/routes/index.routes.js";
import { conectarBD, desconectarBD } from "./src/database/db.js";

async function iniciar() {
  try {
    process.loadEnvFile(fileURLToPath(new URL("./.env", import.meta.url)));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  await conectarBD();

  const server = new Server();
  server.app.use("/api", router);

  const httpServer = server.listen();
  await once(httpServer, "listening");
  console.info(`El servidor se está ejecutando en http://localhost:${httpServer.address().port}`);
}

try {
  await iniciar();
} catch (error) {
  const mensaje = error.code === "EADDRINUSE"
    ? `El puerto ${error.port} ya está en uso. Cerrá la otra instancia o cambiá PORT.`
    : error.message;
  console.error(`No se pudo iniciar FullSport: ${mensaje}`);
  process.exitCode = 1;
  await desconectarBD();
}
