import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import {
  crearOrdenPago,
  obtenerOrden,
  recibirWebhook,
} from "../controllers/orden.controllers.js";

const router = Router();

router.route("/").post(authMiddleware, crearOrdenPago);

router.get("/:id", authMiddleware, obtenerOrden);

router.post("/webhook", recibirWebhook);

export default router;
