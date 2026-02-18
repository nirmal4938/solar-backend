import { Router } from "express";
import { alertController } from "../controllers/alertController.js";

const router = Router();

router.get("/plant/:plantId", alertController.getActive);

export default router;