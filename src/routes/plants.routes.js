import { Router } from "express";
import { plantController } from "../controllers/plantController.js";
import { requirePermission } from "../middleware/rbac.middleware.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

/* ======================================================
   🔐 Apply Authentication to ALL Plant Routes
====================================================== */
router.use(authenticate);

/* ======================================================
   🌱 BASIC PLANT CRUD (Configuration Layer)
====================================================== */

// Get all plants (tenant scoped)
router.get(
  "/",
  requirePermission("PLANT_VIEW"),
  plantController.getAll
);

router.get(
  "/:id/config",
  requirePermission("PLANT_VIEW"),
  plantController.getPlantConfiguration
);

// Create plant configuration (with inverters, batteries, sensors, grid meters)
router.post(
  "/:id/config",
  requirePermission("PLANT_CREATE"),
  plantController.createPlantConfiguration
);

// Update plant configuration (sync child entities)
router.put(
  "/:id/config",
  requirePermission("PLANT_VIEW"),
  plantController.updatePlantConfiguration
);

// Get single plant
router.get(
  "/:id",
  requirePermission("PLANT_VIEW"),
  plantController.getById
);

// Create plant
router.post(
  "/",
  requirePermission("PLANT_CREATE"),
  plantController.createPlant
);

// Update plant
router.put(
  "/:id",
  requirePermission("PLANT_UPDATE"),
  plantController.updatePlant
);

// Delete plant (soft delete recommended)
router.delete(
  "/:id",
  requirePermission("PLANT_DELETE"),
  plantController.deletePlant
);

/* ======================================================
   📊 PLANT OVERVIEW & DASHBOARD AGGREGATES
====================================================== */

// High-level executive overview
router.get(
  "/:id/overview",
  requirePermission("PLANT_VIEW"),
  plantController.getOverview
);

// KPI cards (energy, revenue, carbon, alerts)
router.get(
  "/:id/kpi",
  requirePermission("PLANT_VIEW"),
  plantController.getKpi
);

// Executive summary (date range based)
router.get(
  "/:id/summary",
  requirePermission("PLANT_VIEW"),
  plantController.getSummary
);

// Export plant summary report (PDF/Excel)
router.get(
  "/:id/export-report",
  requirePermission("PLANT_EXPORT"),
  plantController.exportReport
);

/* ======================================================
   ⚡ LIVE STATUS & OPERATIONAL INTELLIGENCE
====================================================== */

// Live operational state (real-time snapshot)
router.get(
  "/:id/live-status",
  requirePermission("PLANT_VIEW"),
  plantController.getLiveStatus
);

// Active alerts count for plant
router.get(
  "/:id/alerts/live-count",
  requirePermission("ALERT_VIEW"),
  plantController.getLiveAlertCount
);

// SLA / escalation health
router.get(
  "/:id/alert-stats",
  requirePermission("ALERT_VIEW"),
  plantController.getAlertStats
);

/* ======================================================
   🔌 ASSET DISCOVERY (Hierarchy View)
====================================================== */

// Get all assets (inverters, batteries, meters)
router.get(
  "/:id/assets",
  requirePermission("PLANT_VIEW"),
  plantController.getAssets
);

// Asset health matrix
router.get(
  "/:id/asset-health",
  requirePermission("PLANT_VIEW"),
  plantController.getAssetHealth
);

/* ======================================================
   📈 TIME-SERIES & ENERGY INTELLIGENCE
====================================================== */

// Generation trend
router.get(
  "/:id/generation",
  requirePermission("PLANT_VIEW"),
  plantController.getGenerationTrend
);

// Consumption trend
router.get(
  "/:id/consumption",
  requirePermission("PLANT_VIEW"),
  plantController.getConsumptionTrend
);

// Grid import/export
router.get(
  "/:id/grid",
  requirePermission("PLANT_VIEW"),
  plantController.getGridTrend
);

// Unified time-series endpoint (multi-metric)
router.get(
  "/:id/timeseries",
  requirePermission("PLANT_VIEW"),
  plantController.getUnifiedTimeseries
);

/* ======================================================
   💰 FINANCIAL & BILLING INTELLIGENCE
====================================================== */

// Tariff config
router.get(
  "/:id/tariff",
  requirePermission("BILLING_VIEW"),
  plantController.getTariff
);

router.put(
  "/:id/tariff",
  requirePermission("BILLING_UPDATE"),
  plantController.updateTariff
);

// Billing summary
router.get(
  "/:id/billing",
  requirePermission("BILLING_VIEW"),
  plantController.getBillingSummary
);

// Billing forecast
router.get(
  "/:id/billing-forecast",
  requirePermission("BILLING_VIEW"),
  plantController.getBillingForecast
);

/* ======================================================
   🌍 ESG & CARBON INTELLIGENCE
====================================================== */

// Carbon impact (CO2 avoided)
router.get(
  "/:id/carbon-impact",
  requirePermission("ESG_VIEW"),
  plantController.getCarbonImpact
);

// Carbon intensity
router.get(
  "/:id/carbon-intensity",
  requirePermission("ESG_VIEW"),
  plantController.getCarbonIntensity
);

// ESG summary block
router.get(
  "/:id/esg-summary",
  requirePermission("ESG_VIEW"),
  plantController.getEsgSummary
);

/* ======================================================
   🤖 AI & FORECASTING
====================================================== */

// Generation forecast
router.get(
  "/:id/forecast",
  requirePermission("AI_VIEW"),
  plantController.getForecast
);

// Forecast deviation
router.get(
  "/:id/forecast-deviation",
  requirePermission("AI_VIEW"),
  plantController.getForecastDeviation
);

// AI performance score
router.get(
  "/:id/ai-score",
  requirePermission("AI_VIEW"),
  plantController.getAiScore
);

/* ======================================================
   🔧 MAINTENANCE & OPERATIONS
====================================================== */

// Maintenance history
router.get(
  "/:id/maintenance",
  requirePermission("MAINTENANCE_VIEW"),
  plantController.getMaintenanceHistory
);

// Maintenance cost summary
router.get(
  "/:id/maintenance-cost",
  requirePermission("MAINTENANCE_VIEW"),
  plantController.getMaintenanceCost
);

/* ======================================================
   📜 AUDIT & GOVERNANCE
====================================================== */

// Plant-level audit logs
router.get(
  "/:id/audit-logs",
  requirePermission("AUDIT_VIEW"),
  plantController.getAuditLogs
);

export default router;