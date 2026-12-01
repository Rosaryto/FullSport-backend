import { Router } from "express";
import { prueba } from "../controllers/prueba.controllers.js";
import carritoRoutes from "./carrito.routes.js";

const router = Router();

router.route("/prueba").get(prueba);
router.use("/carrito", carritoRoutes);

export default router;
