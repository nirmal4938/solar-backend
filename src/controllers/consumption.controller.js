import { consumptionService } from "../services/consumptionService.js";

export const consumptionController = {
async getDayData(req, res) {
    try {
      const { plant_id, date, tz, order = "asc" } = req.query;

      if (!plant_id || !date || !tz) {
        return res.status(400).json({
          success: false,
          message: "plant_id, date and tz are required",
        });
      }

      const result = await consumptionService.getDayDataWithKpi(
        plant_id,
        date,
        tz,
        order
      );

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error("Consumption controller error:", err);
      res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  },

  async ingest(req, res) {
    try {
      await consumptionService.logConsumption(req.body);
      res.status(201).json({ success: true });
    } catch (err) {
      console.error("Ingest error:", err);
      res.status(500).json({ success: false, message: err.message });
    }
  },

  async backfillDay(req, res) {
    try {
      const { plant_id, date } = req.body;
      if (!plant_id || !date) {
        return res
          .status(400)
          .json({ success: false, message: "plant_id and date required" });
      }

      const result = await consumptionService.backfillFullDay(plant_id, date);
      res.json({ success: true, message: "Full day generated", data: result });
    } catch (err) {
      console.error("Backfill error:", err);
      res.status(500).json({ success: false, message: err.message });
    }
  },
};