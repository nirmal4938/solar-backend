import { alertRepo } from "../repositories/alertRepo.js";

export const alertService = {

  /* ===============================
     RAISE OR ESCALATE ALERT
  =============================== */
  async raiseAlert(data) {
    // Validate required keys before creating alert
    if (!data.plant_id || !data.inverter_id || !data.alert_type) {
      console.warn("Skipping alert creation: missing plant_id, inverter_id, or alert_type", data);
      return null;
    }

    const existing = await alertRepo.findActiveByInverterAndType(
      data.inverter_id,
      data.alert_type
    );

    if (existing) {
      // Escalate if severity/message changed
      if (existing.severity !== data.severity || existing.message !== data.message) {
        existing.severity = data.severity;
        existing.message = data.message;
        await existing.save();
      }
      return existing;
    }

    try {
      return await alertRepo.create({
        ...data,
        status: "ACTIVE",
        triggered_at: data.triggered_at || new Date(),
        resolved_at: null
      });
    } catch (err) {
      if (err.code === 11000) {
        console.warn("Duplicate alert detected, skipping insert:", data);
        return await alertRepo.findActiveByInverterAndType(data.inverter_id, data.alert_type);
      }
      throw err;
    }
  },

  /* ===============================
     RESOLVE ALERT
  =============================== */
  async resolveActiveAlert(inverter_id, alert_type, extra = {}) {
    if (!inverter_id || !alert_type) return null;

    const existing = await alertRepo.findActiveByInverterAndType(
      inverter_id,
      alert_type
    );
    if (!existing) return null;

    existing.status = "RESOLVED";
    existing.resolved_at = extra.resolved_at || new Date();
    return existing.save();
  },

  /* ===============================
     GET ACTIVE ALERTS
  =============================== */
  async getActiveAlerts(plantId) {
    if (!plantId) return [];
    return alertRepo.findActiveByPlant(plantId);
  },

  /* ===============================
     GET ALERT HISTORY
  =============================== */
async getAlertHistory(plantId) {

    if (!plantId) return [];

    const alerts = await alertRepo.findHistoryByPlant(plantId);

    return alerts;

  },

  /* ===============================
     MANUAL RESOLVE
  =============================== */
  async manualResolve(alertId) {
    if (!alertId) return null;
    return alertRepo.update(alertId, {
      status: "RESOLVED",
      resolved_at: new Date()
    });
  },

  /* ===============================
     ACKNOWLEDGE ALERT
  =============================== */
  async acknowledge(alertId) {
    if (!alertId) return null;
    return alertRepo.update(alertId, {
      status: "ACKNOWLEDGED"
    });
  }
};