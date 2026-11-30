import { Router } from "express";
import { prueba } from "../controllers/prueba.controllers.js";
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import favoritosRoutes from "./favoritos.routes.js";

import productos from './productos.routes.js';

const router = Router();

router.route("/prueba").get(prueba);

router.use("/auth", authRoutes);
router.use("/usuarios", userRoutes);
router.use("/favoritos", favoritosRoutes);
router.use('/productos', productos);

export default router;
