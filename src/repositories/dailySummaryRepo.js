// =====================================================
// 📊 DAILY ENERGY SUMMARY REPOSITORY
// Enterprise Class-Based Repository
// =====================================================

import DailySummary from "../models/DailySummary.js";

export class DailySummaryRepository {

  /* =====================================================
     UPSERT DAILY SUMMARY
     (Matches DBML: daily_energy_summary)
  ===================================================== */
  async upsert(summary) {
    return DailySummary.findOneAndUpdate(
      {
        plant_id: summary.plant_id,
        date: summary.date
      },
      summary,
      {
        upsert: true,
        new: true
      }
    );
  }

  /* =====================================================
     FIND BY PLANT + DATE
  ===================================================== */
  async findByPlantAndDate(plantId, date) {
    return DailySummary.findOne({
      plant_id: plantId,
      date
    });
  }

  /* =====================================================
     OPTIONAL: GET DATE RANGE (Enterprise Ready)
  ===================================================== */
  async findByDateRange(plantId, startDate, endDate) {
    return DailySummary.find({
      plant_id: plantId,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: 1 });
  }
}