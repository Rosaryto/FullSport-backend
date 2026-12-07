import { Router } from "express";
import { prueba } from "../controllers/prueba.controllers.js";
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import favoritosRoutes from "./favoritos.routes.js";
import categoriasRoutes from "./categorias.routes.js";
import productos from "./productos.routes.js";
import carritoRoutes from "./carrito.routes.js";
import ordenRoutes from "./orden.routes.js";
import imagenesRoutes from "./imagenes.routes.js";
import busquedasRoutes from "./busquedas.routes.js";

const router = Router();

router.route("/prueba").get(prueba);
router.use("/categorias", categoriasRoutes);
router.use("/productos", productos);
router.use("/imagenes", imagenesRoutes);
router.use("/auth", authRoutes);
router.use("/usuarios", userRoutes);
router.use("/favoritos", favoritosRoutes);
router.use("/carrito", carritoRoutes);
router.use("/ordenes",ordenRoutes);
router.use("/busquedas", busquedasRoutes);

export default router;