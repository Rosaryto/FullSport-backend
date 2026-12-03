import { Router } from "express";
import authMiddleware, { adminMiddleware } from "../middlewares/authMiddleware.js";
import {
  listar, obtener, crear, modificar, eliminar, manejarError,
} from "../controllers/productos.controllers.js";
import { validarBusqueda, validarDatos, validarId } from "../validations/productos.js";

const router = Router();

router.get("/", validarBusqueda, listar);
router.get("/:id", validarId, obtener);
router.post("/", authMiddleware, adminMiddleware, validarDatos(false), crear);
router.patch("/:id", authMiddleware, adminMiddleware, validarId, validarDatos(true), modificar);
router.delete("/:id", authMiddleware, adminMiddleware, validarId, eliminar);
router.use(manejarError);

export default router;
