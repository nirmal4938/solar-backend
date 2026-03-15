// =====================================================
// 🔌 GRID REPOSITORY
// Enterprise Class-Based Repository
// =====================================================

import GridLog from "../models/GridLog.js";

export class GridRepository {

  /* =====================================================
     📊 DAY TIME SERIES
     (Grouped by exact timestamp)
  ===================================================== */
  async findDayTimeSeries(plantId, start, end) {
    return GridLog.aggregate([
      {
        $match: {
          plant_id: plantId,
          timestamp: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: "$timestamp",
          import_kw: { $sum: "$import_kw" },
          export_kw: { $sum: "$export_kw" }
        }
      },
      { $sort: { _id: 1 } }
    ]);
  }

  /* =====================================================
     ⏱️ FIND LATEST RECORD FOR PLANT
  ===================================================== */
  async findLatestByPlant(plantId) {
    return GridLog
      .findOne({ plant_id: plantId })
      .sort({ timestamp: -1 })
      .lean();
  }
}