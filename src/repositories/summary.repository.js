// =====================================================
// 📊 DAILY ENERGY SUMMARY REPOSITORY
// Class-Based Repository
// =====================================================

import DailyEnergySummary from "../models/DailyEnergySummary.js";

export class DailyEnergySummaryRepository {

  /**
   * Find today's energy summary for a given plant
   * @param {string} plantId
   * @returns {Object|null}
   */
  async findTodayByPlant(plantId) {
    const today = new Date().toISOString().split("T")[0];
    return DailyEnergySummary.findOne({ plant_id: plantId, date: today }).lean();
  }

  /**
   * Optionally: find by plant and specific date
   * @param {string} plantId
   * @param {Date|string} date
   * @returns {Object|null}
   */
  async findByPlantAndDate(plantId, date) {
    const targetDate = date instanceof Date ? date.toISOString().split("T")[0] : date;
    return DailyEnergySummary.findOne({ plant_id: plantId, date: targetDate }).lean();
  }
}