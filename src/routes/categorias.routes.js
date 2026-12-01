import { Router } from "express";
import validarErrores from "../middlewares/validarErrores.js";
import { validarId, validarCategoria } from "../validations/categoriaValidations.js";
import {
  listarCategorias,
  obtenerCategoria,
  crearCategoria,
  editarCategoria,
  borrarCategoria,
} from "../controllers/categorias.controllers.js";

// B02 · Categorías
// Falta agregar autenticador y esAdmin en crear, editar y borrar
// cuando la autenticación esté en dev
const router = Router();

router.route("/").get(listarCategorias).post(validarCategoria, validarErrores, crearCategoria);

router
  .route("/:id")
  .get(validarId, validarErrores, obtenerCategoria)
  .put(validarId, validarCategoria, validarErrores, editarCategoria)
  .delete(validarId, validarErrores, borrarCategoria);

export default router;