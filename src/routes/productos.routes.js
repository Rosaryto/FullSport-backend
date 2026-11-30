import { Router } from "express";
import {
  listar, obtener, crear, modificar, eliminar, manejarError,
} from "../controllers/productos.controllers.js";
import { validarBusqueda, validarDatos, validarId } from "../validations/productos.js";

const router = Router();
const requerirAdmin = (_req, res) =>
  res.status(503).json({ mensaje: "Administración de productos pendiente de autenticación" });

router.get("/", validarBusqueda, listar);
router.get("/:id", validarId, obtener);
router.post("/", requerirAdmin, validarDatos(false), crear);
router.patch("/:id", requerirAdmin, validarId, validarDatos(true), modificar);
router.delete("/:id", requerirAdmin, validarId, eliminar);
router.use(manejarError);

export default router;
