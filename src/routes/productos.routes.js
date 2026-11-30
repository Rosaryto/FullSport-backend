import { Router } from "express";
import administrarProductos from "../middlewares/administrarProductos.js";
import {
  listar, obtener, crear, modificar, eliminar, validarDatos, validarId, manejarError,
} from "../controllers/productos.controllers.js";

const router = Router();
router.get("/", listar);
router.get("/:id", validarId, obtener);
router.post("/", administrarProductos, validarDatos, crear);
router.patch("/:id", administrarProductos, validarId, validarDatos, modificar);
router.delete("/:id", administrarProductos, validarId, eliminar);
router.use(manejarError);

export default router;
