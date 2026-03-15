// =====================================================
// 🚨 ALERT REPOSITORY
// Enterprise-Grade Repository Layer
// =====================================================

import Alert from "../models/Alert.js";

export class AlertRepository {

  /* =====================================================
     CREATE ALERT
  ===================================================== */
  async create(data) {
    return Alert.create(data);
  }

   async findOne(filter) {
      return Alert.findOne(filter);
    }
     async update(alertId, updateData) {
    return Alert.findByIdAndUpdate(alertId, updateData, { new: true });
  }
  /* =====================================================
     FIND ACTIVE ALERT BY RULE + TARGET
     Used by AlertEngineService
  ===================================================== */
  async findActiveByRuleAndTarget(ruleId, target) {
    return Alert.findOne({
      rule_id: ruleId,
      plant_id: target.plant_id,
      inverter_id: target.inverter_id || null,
      battery_id: target.battery_id || null,
      status: "ACTIVE"
    }).sort({ triggered_at: -1 });
  }

  /* =====================================================
     FIND BY ORGANIZATION
  ===================================================== */
  async findByOrganization(orgId, filters = {}) {
    return Alert.find({
      organization_id: orgId,
      ...filters
    }).sort({ triggered_at: -1 });
  }

  /* =====================================================
     FIND BY PLANT
  ===================================================== */
  async findByPlant(plantId, filters = {}) {
    return Alert.find({
      plant_id: plantId,
      ...filters
    }).sort({ triggered_at: -1 });
  }

  /* =====================================================
     ACKNOWLEDGE ALERT
  ===================================================== */
  async acknowledge(alertId, userId) {
    return Alert.findByIdAndUpdate(
      alertId,
      {
        status: "ACKNOWLEDGED",
        acknowledged_at: new Date(),
        acknowledged_by: userId
      },
      { new: true }
    );
  }

  /* =====================================================
     RESOLVE ALERT
     Used by AlertEngineService (auto_resolve)
  ===================================================== */
  async resolve(alertId, resolvedAt = new Date()) {
    return Alert.findByIdAndUpdate(
      alertId,
      {
        status: "RESOLVED",
        resolved_at: resolvedAt
      },
      { new: true }
    );
  }

  /* =====================================================
     ESCALATE ALERT
  ===================================================== */
  async escalate(alertId) {
    return Alert.findByIdAndUpdate(
      alertId,
      {
        status: "ESCALATED",
        escalated_at: new Date()
      },
      { new: true }
    );
  }

  /* =====================================================
     UPDATE STATUS GENERIC
  ===================================================== */
  async updateStatus(alertId, status) {
    return Alert.findByIdAndUpdate(
      alertId,
      { status },
      { new: true }
    );
  }

  /* =====================================================
     CLOSE ALERT
  ===================================================== */
  async close(alertId) {
    return Alert.findByIdAndUpdate(
      alertId,
      {
        status: "CLOSED",
        resolved_at: new Date()
      },
      { new: true }
    );
  }

  /* =====================================================
     DELETE (Soft Delete Recommended Instead)
  ===================================================== */
  async delete(alertId) {
    return Alert.findByIdAndDelete(alertId);
  }
}