import { Router } from "express";

import plantRoutes from "./plants.routes.js";
import batteryRoutes from "./batteryIntelligence.routes.js";
import batteriesRoutes from './battery.routes.js'
import inverterRoutes from "./inverters.routes.js";
import generationRoutes from "./generation.routes.js";
import consumptionRoutes from "./consumption.routes.js";
import dailySummaryRoutes from "./dailySummary.routes.js";
import alertRoutes from "./alerts.routes.js";

import authRoutes from "./auth.routes.js";

// 🔐 RBAC MODULE ROUTES
import userRoutes from "./users.routes.js";
import roleRoutes from "./roles.routes.js";
import permissionRoutes from "./permissions.routes.js";
// import auditRoutes from "./audit.routes.js";
import alertRulesRoutes from "./alertRule.routes.js";
const router = Router();

/* ==========================
   🔐 AUTH
========================== */
router.use("/auth", authRoutes);

/* ==========================
   👥 USER MANAGEMENT
========================== */
router.use("/users", userRoutes);

/* ==========================
   🛡 RBAC MANAGEMENT
========================== */
router.use("/roles", roleRoutes);
router.use("/permissions", permissionRoutes);

/* ==========================
   📜 AUDIT & COMPLIANCE
========================== */
// router.use("/audit-logs", auditRoutes);

/* ==========================
   🌞 ENERGY MODULES
========================== */
router.use("/plants", plantRoutes);
router.use("/batteries", batteriesRoutes);
router.use("/battery-intelligence", batteryRoutes);
router.use("/inverters", inverterRoutes);
router.use("/generation", generationRoutes);
router.use("/consumption", consumptionRoutes);
router.use("/daily-summary", dailySummaryRoutes);
router.use("/alerts", alertRoutes);
router.use("/alert-rules", alertRulesRoutes);


export default router;