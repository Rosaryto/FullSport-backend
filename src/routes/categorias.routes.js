import { Router } from "express";
import authMiddleware, { adminMiddleware } from "../middlewares/authMiddleware.js";
import validarErrores from "../middlewares/validarErrores.js";
import { validarId, validarCategoria } from "../validations/categoriaValidations.js";
import {
  listarCategorias,
  obtenerCategoria,
  crearCategoria,
  editarCategoria,
  borrarCategoria,
} from "../controllers/categorias.controllers.js";

// B02 · Categorías: listar y obtener son públicas, el resto solo para el admin
const router = Router();

router
  .route("/")
  .get(listarCategorias)
  .post(authMiddleware, adminMiddleware, validarCategoria, validarErrores, crearCategoria);

router
  .route("/:id")
  .get(validarId, validarErrores, obtenerCategoria)
  .put(authMiddleware, adminMiddleware, validarId, validarCategoria, validarErrores, editarCategoria)
  .delete(authMiddleware, adminMiddleware, validarId, validarErrores, borrarCategoria);

export default router;