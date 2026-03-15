import { Router } from "express";
import { inverterController } from "../controllers/inverterController.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requirePermission } from "../middleware/rbac.middleware.js";

const router = Router();

/* ======================================================
   🔐 Apply Authentication to ALL Inverter Routes
====================================================== */
router.use(authenticate);

/* ======================================================
   ⚡ BASIC CRUD (CONFIGURATION LAYER)
====================================================== */

router.get(
  "/",
  requirePermission("BATTERY_VIEW"),
  inverterController.getAll
);

// Get all inverters by plant (tenant scoped)
router.get(
  "/plant/:plantId",
  requirePermission("INVERTER_VIEW"),
  inverterController.getByPlant
);

// Get single inverter
router.get(
  "/:id",
  requirePermission("INVERTER_VIEW"),
  inverterController.getById
);

// Create inverter
router.post(
  "/",
  requirePermission("INVERTER_CREATE"),
  inverterController.create
);

// Update inverter
router.put(
  "/:id",
  requirePermission("INVERTER_UPDATE"),
  inverterController.update
);

// Soft delete inverter
router.delete(
  "/:id",
  requirePermission("INVERTER_DELETE"),
  inverterController.softDelete
);

/* ======================================================
   ⚡ LIVE STATUS & CONTROL
====================================================== */

// Live snapshot (latest telemetry)
router.get(
  "/:id/live-status",
  requirePermission("INVERTER_VIEW"),
  inverterController.getLiveStatus
);

// Update inverter status (ON / OFF / FAULT)
router.patch(
  "/:id/status",
  requirePermission("INVERTER_CONTROL"),
  inverterController.updateStatus
);

// Remote control command (future SCADA ready)
router.post(
  "/:id/control",
  requirePermission("INVERTER_CONTROL"),
  inverterController.sendControlCommand
);

/* ======================================================
   📊 TELEMETRY & TIME-SERIES
====================================================== */

// Raw telemetry logs
router.get(
  "/:id/logs",
  requirePermission("INVERTER_VIEW"),
  inverterController.getLogs
);

// Time-series aggregation (power, energy, voltage)
router.get(
  "/:id/timeseries",
  requirePermission("INVERTER_VIEW"),
  inverterController.getTimeseries
);

// Daily performance summary
router.get(
  "/:id/daily-summary",
  requirePermission("INVERTER_VIEW"),
  inverterController.getDailySummary
);

/* ======================================================
   📈 PERFORMANCE & ANALYTICS
====================================================== */

// Performance metrics (PR, efficiency)
router.get(
  "/:id/performance",
  requirePermission("INVERTER_VIEW"),
  inverterController.getPerformanceMetrics
);

// Availability %
router.get(
  "/:id/availability",
  requirePermission("INVERTER_VIEW"),
  inverterController.getAvailability
);

// Underperformance detection
router.get(
  "/:id/deviation",
  requirePermission("INVERTER_VIEW"),
  inverterController.getPerformanceDeviation
);

/* ======================================================
   🚨 ALERT INTEGRATION
====================================================== */

// Active alerts for inverter
router.get(
  "/:id/alerts",
  requirePermission("ALERT_VIEW"),
  inverterController.getAlerts
);

// Alert statistics
router.get(
  "/:id/alert-stats",
  requirePermission("ALERT_VIEW"),
  inverterController.getAlertStats
);

/* ======================================================
   🔧 MAINTENANCE
====================================================== */

// Maintenance history
router.get(
  "/:id/maintenance",
  requirePermission("MAINTENANCE_VIEW"),
  inverterController.getMaintenanceLogs
);

// Add maintenance log
router.post(
  "/:id/maintenance",
  requirePermission("MAINTENANCE_CREATE"),
  inverterController.addMaintenanceLog
);

/* ======================================================
   🤖 AI & INTELLIGENCE
====================================================== */

// AI anomaly score
router.get(
  "/:id/anomaly-score",
  requirePermission("AI_VIEW"),
  inverterController.getAnomalyScore
);

// Efficiency score
router.get(
  "/:id/efficiency-score",
  requirePermission("AI_VIEW"),
  inverterController.getEfficiencyScore
);

// Overall intelligence score
router.get(
  "/:id/intelligence-score",
  requirePermission("AI_VIEW"),
  inverterController.getIntelligenceScore
);

/* ======================================================
   💰 FINANCIAL IMPACT
====================================================== */

// Revenue contribution
router.get(
  "/:id/revenue-impact",
  requirePermission("BILLING_VIEW"),
  inverterController.getRevenueImpact
);

// Loss estimation (downtime impact)
router.get(
  "/:id/loss-estimation",
  requirePermission("BILLING_VIEW"),
  inverterController.getLossEstimation
);

/* ======================================================
   📜 AUDIT & COMPLIANCE
====================================================== */

// Inverter audit logs
router.get(
  "/:id/audit-logs",
  requirePermission("AUDIT_VIEW"),
  inverterController.getAuditLogs
);

export default router;