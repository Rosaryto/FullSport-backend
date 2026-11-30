import express from "express";

import {
  registerUser,
  loginUser,
  logoutUser,
  getSession,
  verifyEmail,
  resendVerificationCode,
  requestPasswordRecovery,
  verifyRecoveryCode,
  resetPassword,
} from "../controllers/authController.js";
import validarErrores from "../middlewares/validarErrores.js";
import {
  validarRegistro,
  validarLogin,
  validarCodigo,
  validarEmail,
  validarRestablecerPassword,
} from "../validations/authValidations.js";

const router = express.Router();

// Registro y verificación de usuarios
router.post("/register", validarRegistro, validarErrores, registerUser);
router.post("/verificar-correo", validarCodigo, validarErrores, verifyEmail);
router.post(
  "/reenviar-codigo",
  validarEmail,
  validarErrores,
  resendVerificationCode
);

// Inicio y cierre de sesión
router.post("/login", validarLogin, validarErrores, loginUser);
router.post("/logout", logoutUser);
router.get("/sesion", getSession);

// Recuperación de contraseña
router.post(
  "/solicitar-recuperacion",
  validarEmail,
  validarErrores,
  requestPasswordRecovery
);
router.post(
  "/verificar-recuperacion",
  validarCodigo,
  validarErrores,
  verifyRecoveryCode
);
router.post(
  "/restablecer-password",
  validarRestablecerPassword,
  validarErrores,
  resetPassword
);

export default router;
