import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { dirname } from "path";
import { fileURLToPath } from "url";
import "../database/db.js";

// Valida las variables de entorno necesarias para arrancar.
// informa nombres, nolos valores.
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
        "(activa las cookies Secure)."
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
    this.app.use(
      cors({
        origin: process.env.FRONTEND_URL,
        credentials: true,
      }),
    );

    this.app.use(morgan("dev"));
    this.app.use(express.json());
    this.app.use(cookieParser());

    const __dirname = dirname(fileURLToPath(import.meta.url));
    this.app.use(express.static(__dirname + "/../../public"));
  }

  // Debe ejecutarse después de montar el router (ver index.js):
  // registra el 404 y el manejador global de errores en JSON.
  errores() {
    this.app.use((req, res) => {
      res.status(404).json({
        mensaje: "Recurso no encontrado",
      });
    });

    // parámetro `next`  para que Express
    // reconozca este middl como manejador de errores.
    this.app.use((error, req, res, next) => {
      if (res.headersSent) {
        return next(error);
      }

      if (error?.type === "entity.parse.failed") {
        return res.status(400).json({
          mensaje: "El cuerpo de la solicitud no es JSON válido",
        });
      }

      if (error?.type === "entity.too.large") {
        return res.status(413).json({
          mensaje: "La solicitud es demasiado grande",
        });
      }

      if (error?.name === "ValidationError") {
        const mensaje =
          Object.values(error.errors ?? {})[0]?.message ||
          "Los datos enviados no son válidos";

        return res.status(400).json({ mensaje });
      }

      if (error?.name === "CastError") {
        return res.status(400).json({
          mensaje: "El identificador no tiene un formato válido",
        });
      }

      if (error?.code === 11000) {
        return res.status(409).json({
          mensaje: "Ya existe un registro con esos datos",
        });
      }

      if (
        error?.name === "JsonWebTokenError" ||
        error?.name === "TokenExpiredError"
      ) {
        return res.status(401).json({
          mensaje: "Token inválido o expirado",
        });
      }

      // El detalle del error solo se registra
      console.error("Error no controlado:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    });
  }

  listen() {
    this.app.listen(this.port, () => {
      console.info(
        `El servidor se está ejecutando en http://localhost:${this.port}`,
      );
    });
  }
}
