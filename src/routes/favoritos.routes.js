import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import validarErrores from "../middlewares/validarErrores.js";
import {
  validarAgregarFavorito,
  validarQuitarFavorito,
} from "../validations/favoritoValidations.js";
import {
  obtenerFavoritos,
  agregarFavorito,
  quitarFavorito,
} from "../controllers/favoritos.controllers.js";

// B08 · Favoritos: todas las rutas necesitan la sesión iniciada
const router = Router();

router.route("/").get(authMiddleware, obtenerFavoritos);

router
  .route("/:id")
  .post(authMiddleware, validarAgregarFavorito, validarErrores, agregarFavorito)
  .delete(authMiddleware, validarQuitarFavorito, validarErrores, quitarFavorito);

export default router;
