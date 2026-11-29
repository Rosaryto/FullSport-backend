import express from "express";
import { rateLimit } from "express-rate-limit";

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

// Respuesta 429 en JSON, compatible con el frontend (lee `mensaje`)
const responderLimiteAlcanzado = (req, res) => {
  return res.status(429).json({
    mensaje: "Demasiados intentos. Probá de nuevo en unos minutos.",
  });
};

const limitador = (limite, ventanaMs) =>
  rateLimit({
    windowMs: ventanaMs,
    limit: limite,
    standardHeaders: true,
    legacyHeaders: false,
    handler: responderLimiteAlcanzado,
  });

// Límites equilibrados por IP. Solo aplican a estos POST:
// las rutas GET (por ejemplo /sesion) quedan sin límite.
const limiteLogin = limitador(10, 15 * 60 * 1000);
const limiteVerificarCorreo = limitador(5, 15 * 60 * 1000);
const limiteReenviarCodigo = limitador(3, 15 * 60 * 1000);
const limiteSolicitarRecuperacion = limitador(3, 15 * 60 * 1000);
const limiteVerificarRecuperacion = limitador(5, 15 * 60 * 1000);
const limiteRestablecerPassword = limitador(5, 15 * 60 * 1000);
const limiteRegistro = limitador(5, 60 * 60 * 1000);

// Registro y verificación de usuarios
router.post(
  "/register",
  limiteRegistro,
  validarRegistro,
  validarErrores,
  registerUser
);
router.post(
  "/verificar-correo",
  limiteVerificarCorreo,
  validarCodigo,
  validarErrores,
  verifyEmail
);
router.post(
  "/reenviar-codigo",
  limiteReenviarCodigo,
  validarEmail,
  validarErrores,
  resendVerificationCode
);

// Inicio y cierre de sesión
router.post(
  "/login",
  limiteLogin,
  validarLogin,
  validarErrores,
  loginUser
);
router.post("/logout", logoutUser);
router.get("/sesion", getSession);

// Recuperación de contraseña
router.post(
  "/solicitar-recuperacion",
  limiteSolicitarRecuperacion,
  validarEmail,
  validarErrores,
  requestPasswordRecovery
);
router.post(
  "/verificar-recuperacion",
  limiteVerificarRecuperacion,
  validarCodigo,
  validarErrores,
  verifyRecoveryCode
);
router.post(
  "/restablecer-password",
  limiteRestablecerPassword,
  validarRestablecerPassword,
  validarErrores,
  resetPassword
);

export default router;
