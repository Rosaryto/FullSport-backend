import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { dirname } from "path";
import { fileURLToPath } from "url";
import "../database/db.js";
import csrfProtection from "../middlewares/csrfMiddleware.js";

// Valida las variables de entorno necesarias para arrancar.
// Solo informa los nombres, nunca los valores.
const validarEntorno = () => {
  const requeridas = ["JWT_SECRET", "MONGO_URI", "FRONTEND_URL"];
  const faltantes = requeridas.filter((nombre) => !process.env[nombre]);

  if (faltantes.length > 0) {
    console.error(
      `Faltan variables de entorno: ${faltantes.join(", ")}. ` +
        "Ejecutá `pnpm dev` o `pnpm start` (cargan .env con --env-file) " +
        "o creá .env a partir de .env.example."
    );
    process.exit(1);
  }

  if (!process.env.NODE_ENV) {
    console.warn(
      "NODE_ENV no está definida. En producción debe ser `production` " +
        "(activa cookies Secure y desactiva el bypass CSRF en desarrollo)."
    );
  }
};

export default class Server {
  constructor() {
    validarEntorno();
    this.app = express();
    this.port = process.env.PORT || 3000;
    this.middlewares();
  }

  middlewares() {
    // Detrás de un único proxy (Render): permite obtener la IP real del
    // cliente para el rate limit sin permitir falsificarla.
    if (process.env.NODE_ENV === "production") {
      this.app.set("trust proxy", 1);
    }

    this.app.use(
      cors({
        origin: process.env.FRONTEND_URL,
        credentials: true,
      }),
    );

    this.app.use(morgan("dev"));
    this.app.use(express.json());
    this.app.use(cookieParser());

 const origenesPermitidos = [
  process.env.FRONTEND_URL || "http://localhost:5173",
  ...(process.env.CSRF_ALLOWED_ORIGINS
    ? process.env.CSRF_ALLOWED_ORIGINS.split(",")
    : []),
];

this.app.use("/api", csrfProtection(origenesPermitidos));

    const __dirname = dirname(fileURLToPath(import.meta.url));
    this.app.use(express.static(__dirname + "/../../public"));
  }

  listen() {
    this.app.listen(this.port, () => {
      console.info(
        `El servidor se está ejecutando en http://localhost:${this.port}`,
      );
    });
  }
}
