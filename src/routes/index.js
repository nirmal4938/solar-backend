import { Router } from "express";

import plantRoutes from "./plants.routes.js";
import inverterRoutes from "./inverters.routes.js";
import generationRoutes from "./generation.routes.js";
import dailySummaryRoutes from "./dailySummary.routes.js";
import alertRoutes from "./alerts.routes.js";

const router = Router();

router.use("/plants", plantRoutes);
router.use("/inverters", inverterRoutes);
router.use("/generation", generationRoutes);
router.use("/daily-summary", dailySummaryRoutes);
router.use("/alerts", alertRoutes);

export default router;