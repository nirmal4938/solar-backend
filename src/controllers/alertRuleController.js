// controllers/AlertRuleController.js

import { AlertRuleService } from "../services/alertRule.service.js";

export class AlertRuleController {
  constructor() {
    this.service = new AlertRuleService();

    this.getPlantRules = this.getPlantRules.bind(this);
    this.getRule = this.getRule.bind(this);
    this.create = this.create.bind(this);
    this.update = this.update.bind(this);
    this.delete = this.delete.bind(this);
    this.toggle = this.toggle.bind(this);
    this.clone = this.clone.bind(this);
    this.bulkStatus = this.bulkStatus.bind(this);
    this.test = this.test.bind(this);
  }

  /* =====================================================
     GET RULES BY PLANT
  ===================================================== */
  async getPlantRules(req, res) {
    try {
      if (!req.user?.organizationId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized"
        });
      }

      const orgId = req.user.organizationId;
      const { plantId } = req.params;

      const data = await this.service.getPlantRules(orgId, plantId);

      return res.status(200).json({
        success: true,
        data
      });

    } catch (err) {
      console.error("getPlantRules error:", err);
      return res.status(500).json({
        success: false,
        message: err.message
      });
    }
  }

  /* =====================================================
     GET SINGLE RULE
  ===================================================== */
  async getRule(req, res) {
    try {
      if (!req.user?.organizationId) {
        return res.status(401).json({ success: false });
      }

      const orgId = req.user.organizationId;
      const { ruleId } = req.params;

      const rule = await this.service.getRule(orgId, ruleId);

      if (!rule) {
        return res.status(404).json({
          success: false,
          message: "Rule not found"
        });
      }

      return res.json({
        success: true,
        data: rule
      });

    } catch (err) {
      console.error("getRule error:", err);
      return res.status(500).json({
        success: false,
        message: err.message
      });
    }
  }

  /* =====================================================
     CREATE RULE
  ===================================================== */
  async create(req, res) {
    try {
      if (!req.user?.organizationId) {
        return res.status(401).json({ success: false });
      }

      const orgId = req.user.organizationId;

      const rule = await this.service.createRule(orgId, req.body);

      return res.status(201).json({
        success: true,
        data: rule
      });

    } catch (err) {
      console.error("create rule error:", err);
      return res.status(500).json({
        success: false,
        message: err.message
      });
    }
  }

  /* =====================================================
     UPDATE RULE
  ===================================================== */
  async update(req, res) {
    try {
      if (!req.user?.organizationId) {
        return res.status(401).json({ success: false });
      }

      const orgId = req.user.organizationId;
      const { ruleId } = req.params;

      const rule = await this.service.updateRule(
        orgId,
        ruleId,
        req.body
      );

      return res.json({
        success: true,
        data: rule
      });

    } catch (err) {
      console.error("update rule error:", err);
      return res.status(500).json({
        success: false,
        message: err.message
      });
    }
  }

  /* =====================================================
     DELETE RULE
  ===================================================== */
  async delete(req, res) {
    try {
      if (!req.user?.organizationId) {
        return res.status(401).json({ success: false });
      }

      const orgId = req.user.organizationId;
      const { ruleId } = req.params;

      await this.service.deleteRule(orgId, ruleId);

      return res.json({ success: true });

    } catch (err) {
      console.error("delete rule error:", err);
      return res.status(500).json({
        success: false,
        message: err.message
      });
    }
  }

  /* =====================================================
     TOGGLE RULE
  ===================================================== */
  async toggle(req, res) {
    try {
      const orgId = req.user.organizationId;
      const { ruleId } = req.params;

      const rule = await this.service.toggleRule(orgId, ruleId);

      return res.json({
        success: true,
        data: rule
      });

    } catch (err) {
      console.error("toggle rule error:", err);
      return res.status(500).json({
        success: false,
        message: err.message
      });
    }
  }

  /* =====================================================
     CLONE RULE
  ===================================================== */
  async clone(req, res) {
    try {
      const orgId = req.user.organizationId;
      const { ruleId } = req.params;

      const rule = await this.service.cloneRule(orgId, ruleId);

      return res.json({
        success: true,
        data: rule
      });

    } catch (err) {
      console.error("clone rule error:", err);
      return res.status(500).json({
        success: false,
        message: err.message
      });
    }
  }

  /* =====================================================
     BULK STATUS UPDATE
  ===================================================== */
  async bulkStatus(req, res) {
    try {
      const orgId = req.user.organizationId;
      const { ids, is_active } = req.body;

      await this.service.bulkStatus(orgId, ids, is_active);

      return res.json({ success: true });

    } catch (err) {
      console.error("bulk status error:", err);
      return res.status(500).json({
        success: false,
        message: err.message
      });
    }
  }

  /* =====================================================
     TEST RULE
  ===================================================== */
  async test(req, res) {
    try {
      const orgId = req.user.organizationId;
      const { ruleId } = req.params;

      const result = await this.service.testRule(
        orgId,
        ruleId,
        req.body
      );

      return res.json({
        success: true,
        result
      });

    } catch (err) {
      console.error("test rule error:", err);
      return res.status(500).json({
        success: false,
        message: err.message
      });
    }
  }
}

export const alertRuleController = new AlertRuleController();