import { Router } from "express";
import { prueba } from "../controllers/prueba.controllers.js";
import categoriasRoutes from "./categorias.routes.js";

const router = Router();

router.route("/prueba").get(prueba);
router.use("/categorias", categoriasRoutes);

export default router;