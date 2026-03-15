import { Router } from "express";
import { alertController } from "../controllers/alertController.js";

const router = Router();

router.get("/plant/:plantId/active", alertController.getActive);
router.get("/plant/:plantId/history", alertController.getHistory);
router.patch("/:alertId/acknowledge", alertController.acknowledge); // optional
router.patch("/:alertId/resolve", alertController.manualResolve); // optional




export default router;