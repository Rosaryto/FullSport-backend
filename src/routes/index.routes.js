import { Router } from "express";
import { prueba } from "../controllers/prueba.controllers.js";

import productos from './productos.routes.js';

const router = Router();

router.route("/prueba").get(prueba);

router.use('/productos', productos);

export default router;
