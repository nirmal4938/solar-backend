import { inverterService } from "../services/inverterService.js";

export const inverterController = {
  async getByPlant(req, res) {
    const inverters = await inverterService.getByPlant(req.params.plantId);
    res.json({ success: true, data: inverters });
  },

  async updateStatus(req, res) {
    const inverter = await inverterService.updateStatus(
      req.params.id,
      req.body.status
    );
    res.json({ success: true, data: inverter });
  }
};