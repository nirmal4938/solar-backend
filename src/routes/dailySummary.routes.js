import { Router } from "express";
import { dailySummaryController } from "../controllers/dailySummaryController.js";

const router = Router();

router.get("/", dailySummaryController.get);

export default router;