import { Router } from "express";
import { plantController } from "../controllers/plantController.js";

const router = Router();

router.get("/", plantController.getAll);
router.get("/:id", plantController.getById);
router.post("/", plantController.create);

export default router;