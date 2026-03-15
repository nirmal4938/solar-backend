import { alertService } from "../services/alertService.js";

export const alertController = {

  /* ===============================
     GET ACTIVE ALERTS
  =============================== */
  async getActive(req, res) {
    try {
      const alerts = await alertService.getActiveAlerts(
        req.params.plantId
      );

      res.json({
        success: true,
        data: alerts
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err.message
      });
    }
  },

  /* ===============================
     GET HISTORY
  =============================== */
async getHistory(req, res) {

    try {

      const { plantId } = req.params;

      if (!plantId) {
        return res.status(400).json({
          success: false,
          message: "plantId required"
        });
      }

      const alerts = await alertService.getAlertHistory(plantId);

      res.json({
        success: true,
        count: alerts.length,
        data: alerts
      });

    } catch (err) {

      console.error("Alert history error:", err);

      res.status(500).json({
        success: false,
        error: err.message
      });

    }

  },

  /* ===============================
     MANUAL RESOLVE
  =============================== */
  async manualResolve(req, res) {
    try {
      const alert = await alertService.manualResolve(
        req.params.alertId
      );

      if (!alert) {
        return res.status(404).json({
          success: false,
          error: "Alert not found"
        });
      }

      res.json({
        success: true,
        data: alert
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err.message
      });
    }
  },

  /* ===============================
     ACKNOWLEDGE ALERT
  =============================== */
  async acknowledge(req, res) {
    try {
      const alert = await alertService.acknowledge(
        req.params.alertId
      );

      if (!alert) {
        return res.status(404).json({
          success: false,
          error: "Alert not found"
        });
      }

      res.json({
        success: true,
        data: alert
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err.message
      });
    }
  }
};