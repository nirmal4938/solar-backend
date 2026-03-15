import { inverterService } from "../services/inverterService.js";

const safe = (fn) => async (req, res, next) => {
  try {
    const data = await fn(req, res);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const inverterController = {
  /* ======================================================
     ⚡ BASIC CRUD
  ====================================================== */

    getAll: safe((req) => {
    const { plantId } = req.query;
    const organizationId = req.user.organization_id;

    return inverterService.getAll({
      plantId,
      organizationId,
    });
  }),

  getByPlant: safe((req) =>
    inverterService.getByPlant(req.params.plantId)
  ),

  getById: safe((req) =>
    inverterService.getById(req.params.id)
  ),

  create: async (req, res, next) => {
    try {
      const data = await inverterService.create(req.body);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  update: safe((req) =>
    inverterService.update(req.params.id, req.body)
  ),

  softDelete: safe((req) =>
    inverterService.softDelete(req.params.id)
  ),

  /* ======================================================
     ⚡ LIVE STATUS & CONTROL
  ====================================================== */

  updateStatus: safe((req) =>
    inverterService.updateStatus(req.params.id, req.body.status)
  ),

  getLiveStatus: safe((req) =>
    inverterService.getLiveStatus(req.params.id)
  ),

  sendControlCommand: safe((req) =>
    inverterService.sendControlCommand(req.params.id, req.body)
  ),

  /* ======================================================
     📊 TELEMETRY
  ====================================================== */

  getLogs: safe((req) =>
    inverterService.getLogs(req.params.id, req.query)
  ),

  getTimeseries: safe((req) =>
    inverterService.getTimeseries(req.params.id, req.query)
  ),

  getDailySummary: safe((req) =>
    inverterService.getDailySummary(req.params.id, req.query)
  ),

  /* ======================================================
     📈 PERFORMANCE
  ====================================================== */

  getPerformanceMetrics: safe((req) =>
    inverterService.getPerformanceMetrics(req.params.id)
  ),

  getAvailability: safe((req) =>
    inverterService.getAvailability(req.params.id)
  ),

  getPerformanceDeviation: safe((req) =>
    inverterService.getPerformanceDeviation(req.params.id)
  ),

  /* ======================================================
     🚨 ALERTS
  ====================================================== */

  getAlerts: safe((req) =>
    inverterService.getAlerts(req.params.id)
  ),

  getAlertStats: safe((req) =>
    inverterService.getAlertStats(req.params.id)
  ),

  /* ======================================================
     🔧 MAINTENANCE
  ====================================================== */

  getMaintenanceLogs: safe((req) =>
    inverterService.getMaintenanceLogs(req.params.id)
  ),

  addMaintenanceLog: async (req, res, next) => {
    try {
      const data = await inverterService.addMaintenanceLog(
        req.params.id,
        req.body
      );
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  /* ======================================================
     🤖 AI
  ====================================================== */

  getAnomalyScore: safe((req) =>
    inverterService.getAnomalyScore(req.params.id)
  ),

  getEfficiencyScore: safe((req) =>
    inverterService.getEfficiencyScore(req.params.id)
  ),

  getIntelligenceScore: safe((req) =>
    inverterService.getIntelligenceScore(req.params.id)
  ),

  /* ======================================================
     💰 FINANCIAL
  ====================================================== */

  getRevenueImpact: safe((req) =>
    inverterService.getRevenueImpact(req.params.id)
  ),

  getLossEstimation: safe((req) =>
    inverterService.getLossEstimation(req.params.id)
  ),

  /* ======================================================
     📜 AUDIT
  ====================================================== */

  getAuditLogs: safe((req) =>
    inverterService.getAuditLogs(req.params.id)
  ),
};