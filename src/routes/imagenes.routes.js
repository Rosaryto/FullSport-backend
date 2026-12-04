import { Router } from "express";
import authMiddleware, { adminMiddleware } from "../middlewares/authMiddleware.js";
import subirImagen from "../middlewares/subirImagen.js";
import { subirImagenProducto } from "../controllers/imagenes.controllers.js";

// B04 · Imágenes: solo el admin puede subir
const router = Router();

router.post("/", authMiddleware, adminMiddleware, subirImagen, subirImagenProducto);

export default router;