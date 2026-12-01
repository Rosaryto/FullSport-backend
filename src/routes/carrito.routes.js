import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { obtenerCarrito,agregarAlCarrito,vaciarCarrito,} from "../controllers/carrito.controllers.js";

const router = Router();

router
  .route("/")
  .get(authenticate, obtenerCarrito)
  .post(authenticate, agregarAlCarrito)
  .delete(authenticate, vaciarCarrito);

export default router;
