import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import {crearOrdenPago,recibirWebhook,} from "../controllers/orden.controllers.js";

const router = Router();

router.route("/").post(authMiddleware,crearOrdenPago);

// Ruta pública: las peticiones provienen de los servidores de Mercado Pago.
// La autenticidad se valida con la firma dentro del controlador.
router.post("/webhook", recibirWebhook);

export default router;
