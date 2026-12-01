import { Router } from "express";
import { prueba } from "../controllers/prueba.controllers.js";
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import Categoria from "../models/Categoria.js";

import productos from './productos.routes.js';

const router = Router();

router.route("/prueba").get(prueba);
router.get("/categorias", async (_req, res) => {
  res.json(await Categoria.find().select("nombre").sort({ nombre: 1 }).lean());
});

router.use('/productos', productos);

router.use("/auth", authRoutes);
router.use("/usuarios", userRoutes);

export default router;
