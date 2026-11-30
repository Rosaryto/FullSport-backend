import { Router } from "express";
import {
  listar, obtener, crear, modificar, eliminar, manejarError,
} from "../controllers/productos.controllers.js";
import { validarBusqueda, validarDatos, validarId } from "../validations/productos.js";

const router = Router();
const requerirAutenticacion = (_req, res) =>
  res.status(503).json({ mensaje: "Administración de productos sin configurar" });

router.get("/", validarBusqueda, listar);
router.get("/:id", validarId, obtener);
router.post("/", requerirAutenticacion, validarDatos(false), crear);
router.patch("/:id", requerirAutenticacion, validarId, validarDatos(true), modificar);
router.delete("/:id", requerirAutenticacion, validarId, eliminar);
router.use(manejarError);

export default router;
