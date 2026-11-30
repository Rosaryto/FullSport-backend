import { param } from "express-validator";
import Producto from "../models/Producto.js";

const MSJ_ID_INVALIDO = "El identificador del producto no es válido";

// Para quitar: alcanza con que el id tenga el formato de MongoDB
// (así se puede quitar un producto aunque ya no exista en el catálogo)
export const validarQuitarFavorito = [
  param("id").isMongoId().withMessage(MSJ_ID_INVALIDO),
];

// Para agregar: además el producto tiene que existir
export const validarAgregarFavorito = [
  param("id")
    .isMongoId()
    .withMessage(MSJ_ID_INVALIDO)
    .bail()
    .custom(async (id) => {
      const producto = await Producto.findById(id);
      if (!producto) {
        throw new Error("El producto no existe");
      }
      return true;
    }),
];
