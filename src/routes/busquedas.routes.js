import { Router } from "express";
import { populares } from "../controllers/busquedas.controllers.js";

const router = Router();

router.get("/populares", populares);

export default router;
