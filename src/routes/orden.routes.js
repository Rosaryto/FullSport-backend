import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import { crearOrdenPago } from "../controllers/orden.controllers.js";

const router = Router();

router.route("/").post(authMiddleware,crearOrdenPago);

export default router;
