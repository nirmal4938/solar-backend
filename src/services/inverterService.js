import { InverterRepository } from "../repositories/inverterRepo.js";
const inverterRepository = new InverterRepository()
export const inverterService = {
  /* ======================================================
     BASIC CRUD
  ====================================================== */

    async getAll({ plantId, organizationId }) {

    if (plantId) {
      return inverterRepository.findByPlant(plantId);
    }

    return inverterRepository.findAllByOrganization(organizationId);
  },

  async getByPlant(plantId) {
    return inverterRepository.findByPlant(plantId);
  },

  async getById(id) {
    const inverter = await inverterRepository.findById(id);
    if (!inverter) throw new Error("Inverter not found");
    return inverter;
  },

  async create(data) {
    return inverterRepository.create(data);
  },

  async update(id, data) {
    return inverterRepository.update(id, data);
  },

  async softDelete(id) {
    return inverterRepository.softDelete(id);
  },

  async updateStatus(id, status) {
    const allowed = ["ON", "OFF", "FAULT"];
    if (!allowed.includes(status))
      throw new Error("Invalid inverter status");

    return inverterRepository.updateStatus(id, status);
  },

  /* ======================================================
     LIVE STATUS & CONTROL
  ====================================================== */

  async getLiveStatus(id) {
    const inverter = await inverterRepository.findById(id);
    if (!inverter) throw new Error("Inverter not found");

    const telemetry = await inverterRepository.getLatestTelemetry(id);

    return {
      inverter,
      latestTelemetry: telemetry,
    };
  },

  async sendControlCommand(id, commandPayload) {
    // Future SCADA integration
    return inverterRepository.logControlCommand({
      inverter_id: id,
      command: commandPayload,
      executed_at: new Date(),
    });
  },

  /* ======================================================
     TELEMETRY & TIME SERIES
  ====================================================== */

  async getLogs(id, query) {
    const { from, to } = query || {};
    return inverterRepository.getLogs(
      id,
      from ? new Date(from) : null,
      to ? new Date(to) : null
    );
  },

  async getTimeseries(id, query) {
    const { interval = "hour", from, to } = query || {};

    return inverterRepository.getAggregatedTelemetry({
      inverter_id: id,
      interval,
      from: from ? new Date(from) : null,
      to: to ? new Date(to) : null,
    });
  },

  async getDailySummary(id, query) {
    const { date } = query || {};

    return inverterRepository.getDailySummary(
      id,
      date ? new Date(date) : new Date()
    );
  },

  /* ======================================================
     PERFORMANCE
  ====================================================== */

  async getPerformanceMetrics(id) {
    return inverterRepository.getPerformanceMetrics(id);
  },

  async getAvailability(id) {
    return inverterRepository.getAvailability(id);
  },

  async getPerformanceDeviation(id) {
    return inverterRepository.getPerformanceDeviation(id);
  },

  /* ======================================================
     ALERTS
  ====================================================== */

  async getAlerts(id) {
    return inverterRepository.getActiveAlerts(id);
  },

  async getAlertStats(id) {
    return inverterRepository.getAlertStats(id);
  },

  /* ======================================================
     MAINTENANCE
  ====================================================== */

  async getMaintenanceLogs(id) {
    return inverterRepository.getMaintenanceLogs(id);
  },

  async addMaintenanceLog(inverterId, body) {
    return inverterRepository.addMaintenanceLog({
      inverter_id: inverterId,
      plant_id: body.plant_id,
      issue_description: body.issue_description,
      action_taken: body.action_taken,
      cost: body.cost,
      performed_at: new Date(),
    });
  },

  /* ======================================================
     🤖 AI & INTELLIGENCE (Placeholder Ready)
  ====================================================== */

  async getAnomalyScore(id) {
    return inverterRepository.getAnomalyScore(id);
  },

  async getEfficiencyScore(id) {
    return inverterRepository.getEfficiencyScore(id);
  },

  async getIntelligenceScore(id) {
    return inverterRepository.getIntelligenceScore(id);
  },

  /* ======================================================
     💰 FINANCIAL
  ====================================================== */

  async getRevenueImpact(id) {
    return inverterRepository.getRevenueImpact(id);
  },

  async getLossEstimation(id) {
    return inverterRepository.getLossEstimation(id);
  },

  /* ======================================================
     📜 AUDIT
  ====================================================== */

  async getAuditLogs(id) {
    return inverterRepository.getAuditLogs(id);
  },
};