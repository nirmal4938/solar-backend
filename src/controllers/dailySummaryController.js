import { dailySummaryService } from "../services/dailySummaryService.js";

export const dailySummaryController = {
  async get(req, res) {
    const { plant_id, date } = req.query;

    const summary = await dailySummaryService.generateForDay(
      plant_id,
      date
    );

    res.json({ success: true, data: summary });
  }
};