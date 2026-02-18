import { Router } from "express";
import { inverterController } from "../controllers/inverterController.js";

const router = Router();

router.get("/plant/:plantId", inverterController.getByPlant);
router.patch("/:id/status", inverterController.updateStatus);

export default router;