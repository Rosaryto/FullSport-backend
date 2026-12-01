import { Router } from "express";
import { prueba } from "../controllers/prueba.controllers.js";
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import categoriasRoutes from "./categorias.routes.js";

import productos from './productos.routes.js';

const router = Router();

router.route("/prueba").get(prueba);
router.use("/categorias", categoriasRoutes);

router.use('/productos', productos);

router.use("/auth", authRoutes);
router.use("/usuarios", userRoutes);

export default router;