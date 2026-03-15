// services/AlertRuleService.js
import { AlertRuleRepo } from "../repositories/alertRule.repository.js";

export class AlertRuleService {
  constructor() {
    this.repo = new AlertRuleRepo();
  }

  async getPlantRules(orgId, plantId) {
    return this.repo.findByPlant(orgId, plantId);
  }

  async getRule(orgId, ruleId) {
    return this.repo.findById(orgId, ruleId);
  }

  async createRule(orgId, data) {
    const payload = this.#buildCreatePayload(orgId, data);
    return this.repo.create(payload);
  }

  async updateRule(orgId, ruleId, data) {
    return this.repo.update(orgId, ruleId, data);
  }

  async deleteRule(orgId, ruleId) {
    return this.repo.delete(orgId, ruleId);
  }

  async toggleRule(orgId, ruleId) {
    const rule = await this.repo.findById(orgId, ruleId);
    if (!rule) return null;

    rule.is_active = !rule.is_active;
    return rule.save();
  }

  async cloneRule(orgId, ruleId) {
    const rule = await this.repo.findById(orgId, ruleId);
    if (!rule) return null;

    const cloned = rule.toObject();
    delete cloned._id;

    cloned.rule_name = rule.rule_name + " (Copy)";
    cloned.is_active = false;

    return this.repo.create(cloned);
  }

  async bulkStatus(orgId, ids, is_active) {
    return this.repo.bulkUpdateStatus(orgId, ids, is_active);
  }

  async testRule(orgId, ruleId, payload) {
    const rule = await this.repo.findById(orgId, ruleId);
    if (!rule) return null;

    const { metric, operator, value } = rule.condition_expression;

    const input = payload[metric];

    switch (operator) {
      case "<":
        return input < value;
      case ">":
        return input > value;
      case "==":
        return input == value;
      default:
        throw new Error("Unsupported operator");
    }
  }

  #buildCreatePayload(orgId, data) {
    return {
      organization_id: orgId,
      plant_id:
        data.scope_level === "PLANT" ? data.plant_id : null,
      rule_name: data.rule_name,
      rule_type: data.rule_type,
      scope_level: data.scope_level,
      condition_expression: data.condition_expression,
      evaluation_frequency: data.evaluation_frequency,
      cooldown_minutes: data.cooldown_minutes,
      auto_resolve: data.auto_resolve,
      notification_channels: data.notification_channels,
      severity: data.severity,
      priority: data.priority,
      is_active: data.is_active ?? true
    };
  }
}