import { body, param } from "express-validator";

// B02 · Categorías
export const validarId = [
  param("id").isMongoId().withMessage("El id de la categoría no es válido"),
];

export const validarCategoria = [
  body("nombre")
    .notEmpty()
    .withMessage("El nombre es obligatorio")
    .isLength({ min: 3, max: 40 })
    .withMessage("El nombre debe tener entre 3 y 40 caracteres")
    .trim(),
  body("descripcion")
    .optional()
    .isLength({ max: 300 })
    .withMessage("La descripción puede tener hasta 300 caracteres")
    .trim(),
];