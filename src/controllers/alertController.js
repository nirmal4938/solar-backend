import { alertService } from "../services/alertService.js";

export const alertController = {
  async getActive(req, res) {
    const alerts = await alertService.getActiveAlerts(req.params.plantId);
    res.json({ success: true, data: alerts });
  }
};