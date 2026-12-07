import express from "express";
import authMiddleware, {
  adminMiddleware,
} from "../middlewares/authMiddleware.js";
import validarErrores from "../middlewares/validarErrores.js";
import { validarNuevoAdmin } from "../validations/authValidations.js";
import {
  getUserProfile,
  listarUsuarios,
  cambiarEstadoUsuario,
  crearAdministrador,
} from "../controllers/userController.js";

const router = express.Router();

router.get("/perfil", authMiddleware, getUserProfile);

router.get("/", authMiddleware, adminMiddleware, listarUsuarios);

router.post(
  "/admin",
  authMiddleware,
  adminMiddleware,
  validarNuevoAdmin,
  validarErrores,
  crearAdministrador
);

router.put("/:id", authMiddleware, adminMiddleware, cambiarEstadoUsuario);

export default router;
