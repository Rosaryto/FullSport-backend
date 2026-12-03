import { Router } from "express";
import authMiddleware, { adminMiddleware } from "../middlewares/authMiddleware.js";
import {
  obtenerCarrito,
  agregarAlCarrito,
  vaciarCarrito,
  eliminarProductoDelCarrito,
  restarUnidadDelCarrito,
} from "../controllers/carrito.controllers.js";

const router = Router();

router
  .route("/")
  .get(authMiddleware, obtenerCarrito)
  .post(authMiddleware, agregarAlCarrito)
  .delete(authMiddleware, vaciarCarrito);

router.delete("/productos/:productoId",authMiddleware,eliminarProductoDelCarrito);
router.patch("/productos/:productoId/restar", authMiddleware, restarUnidadDelCarrito);

export default router;
