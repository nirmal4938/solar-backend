// routes/batteries.routes.js
import { Router } from "express";
import { batteryController } from "../controllers/battery.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requirePermission } from "../middleware/rbac.middleware.js";

const router = Router();

/* ======================================================
   🔐 Apply Authentication to ALL Battery Routes
====================================================== */
router.use(authenticate);

/* ======================================================
   🔋 BASIC CRUD (CONFIGURATION LAYER)
====================================================== */

// Get all batteries (tenant scoped)
router.get(
  "/",
  requirePermission("BATTERY_VIEW"),
  batteryController.getAll
);

// Get single battery
router.get(
  "/:id",
  requirePermission("BATTERY_VIEW"),
  batteryController.getById
);

// Create battery (frontend expects /batteries/add)
router.post(
  "/add",
  requirePermission("BATTERY_VIEW"),
  batteryController.create
);

// Update battery configuration
router.put(
  "/:id",
  requirePermission("BATTERY_VIEW"),
  batteryController.update
);

// // Soft delete battery
// router.delete(
//   "/:id",
//   requirePermission("BATTERY_DELETE"),
//   batteryController.softDelete
// );

// // Get all batteries by plant
// router.get(
//   "/plant/:plantId",
//   requirePermission("BATTERY_VIEW"),
//   batteryController.getByPlant
// );

// /* ======================================================
//    📊 TELEMETRY, MAINTENANCE & AI
// ====================================================== */

// // Raw telemetry logs
// router.get(
//   "/:id/logs",
//   requirePermission("BATTERY_VIEW"),
//   batteryController.getLogs
// );

// // Maintenance logs (frontend expects /batteries/:id/maintenance)
// router.get(
//   "/:id/maintenance",
//   requirePermission("BATTERY_VIEW"),
//   batteryController.getMaintenance
// );

// // AI intelligence metrics (frontend expects /batteries/:id/ai)
// router.get(
//   "/:id/ai",
//   requirePermission("AI_VIEW"),
//   batteryController.getAI
// );

export default router;