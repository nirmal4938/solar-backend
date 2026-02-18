// src/repositories/dailySummaryRepo.js
import DailySummary from "../models/DailySummary.js";

export const dailySummaryRepo = {
  upsert(summary) {
    return DailySummary.findOneAndUpdate(
      { plant_id: summary.plant_id, date: summary.date },
      summary,
      { upsert: true, new: true }
    );
  },

  findByPlantAndDate(plantId, date) {
    return DailySummary.findOne({
      plant_id: plantId,
      date
    });
  }
};