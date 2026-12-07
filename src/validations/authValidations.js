import { body } from "express-validator";

const esTexto = (valor) => typeof valor === "string" && valor.trim().length > 0;

const esCodigo = (valor) => typeof valor === "string" || typeof valor === "number";

const esString = (valor) => typeof valor === "string";

const camposObligatorios = (campos, mensaje) =>
  body(campos).notEmpty().withMessage(mensaje);

const formatoEmail = (mensaje) =>
  body("email")
    .custom(esString)
    .withMessage(mensaje)
    .bail()
    .trim()
    .isEmail()
    .withMessage(mensaje);

const passwordSegura = (campo, mensajeTipo, mensajePassword) =>
  body(campo)
    .custom(esString)
    .withMessage(mensajeTipo)
    .bail()
    .isLength({ min: 8 })
    .withMessage(mensajePassword)
    .matches(/[A-Z]/)
    .withMessage(mensajePassword)
    .matches(/[a-z]/)
    .withMessage(mensajePassword)
    .matches(/[0-9]/)
    .withMessage(mensajePassword)
    .matches(/[^A-Za-z0-9\s]/)
    .withMessage(mensajePassword);

const MSJ_TODOS_OBLIGATORIOS = "Todos los campos son obligatorios";

const MSJ_NOMBRE_APELLIDO = "El nombre y el apellido deben ser texto válido";

const MSJ_EMAIL_FORMATO = "El correo electrónico no tiene un formato válido";

const MSJ_PASSWORD =
  "La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial";

const MSJ_SESION_OBLIGATORIO =
  "El correo electrónico y la contraseña son obligatorios";

const MSJ_SESION_FORMATO =
  "El correo electrónico o la contraseña no tienen un formato válido";

const MSJ_CODIGO_OBLIGATORIO = "El correo electrónico y el código son obligatorios";

const MSJ_CODIGO_FORMATO =
  "El correo electrónico o el código no tienen un formato válido";

const MSJ_EMAIL_OBLIGATORIO = "El correo electrónico es obligatorio";

const MSJ_DATOS_FORMATO = "Los datos enviados no tienen un formato válido";

const MSJ_NUEVA_PASSWORD =
  "La nueva contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial";

export const validarRegistro = [
  camposObligatorios(
    ["nombre", "apellido", "email", "password"],
    MSJ_TODOS_OBLIGATORIOS
  ),
  body("nombre").custom(esTexto).withMessage(MSJ_NOMBRE_APELLIDO),
  body("apellido").custom(esTexto).withMessage(MSJ_NOMBRE_APELLIDO),
  formatoEmail(MSJ_EMAIL_FORMATO),
  passwordSegura("password", MSJ_PASSWORD, MSJ_PASSWORD),
];

export const validarLogin = [
  camposObligatorios(["email", "password"], MSJ_SESION_OBLIGATORIO),
  formatoEmail(MSJ_SESION_FORMATO),
  body("password").custom(esString).withMessage(MSJ_SESION_FORMATO),
];

export const validarCodigo = [
  camposObligatorios(["email", "codigo"], MSJ_CODIGO_OBLIGATORIO),
  formatoEmail(MSJ_CODIGO_FORMATO),
  body("codigo").custom(esCodigo).withMessage(MSJ_CODIGO_FORMATO),
];

export const validarEmail = [
  camposObligatorios(["email"], MSJ_EMAIL_OBLIGATORIO),
  formatoEmail(MSJ_EMAIL_FORMATO),
];

export const validarRestablecerPassword = [
  camposObligatorios(
    ["email", "tokenRecuperacion", "nuevaPassword"],
    MSJ_TODOS_OBLIGATORIOS
  ),
  formatoEmail(MSJ_DATOS_FORMATO),
  body("tokenRecuperacion").custom(esString).withMessage(MSJ_DATOS_FORMATO),
  passwordSegura("nuevaPassword", MSJ_DATOS_FORMATO, MSJ_NUEVA_PASSWORD),
];

export const validarNuevoAdmin = validarRegistro;
