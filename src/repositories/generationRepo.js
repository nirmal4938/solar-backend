// =====================================================
// ⚡ GENERATION REPOSITORY
// Enterprise Class-Based Repository
// =====================================================

import GenerationLog from "../models/GenerationLog.js";

export class GenerationRepository {

  /* =====================================================
     📊 DAY TIME SERIES
     (Grouped by exact timestamp)
  ===================================================== */
  async findDayTimeSeries(plantId, start, end) {
    return GenerationLog.aggregate([
      {
        $match: {
          plant_id: plantId,
          timestamp: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: "$timestamp",
          power_kw: { $sum: "$power_kw" },
          energy_kwh: { $sum: "$energy_kwh" }
        }
      },
      { $sort: { _id: 1 } }
    ]);
  }

  /* =====================================================
     🔌 INVERTER CONTRIBUTION
     (Energy split by inverter)
  ===================================================== */
  async getInverterContribution(plantId, start, end) {
    return GenerationLog.aggregate([
      {
        $match: {
          plant_id: plantId,
          timestamp: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: "$inverter_id",
          total_energy: { $sum: "$energy_kwh" }
        }
      },
      { $sort: { total_energy: -1 } }
    ]);
  }

  /* =====================================================
     ➕ INSERT SINGLE LOG
  ===================================================== */
  async insert(log) {
    return GenerationLog.create(log);
  }

  /* =====================================================
     ➕ INSERT MULTIPLE LOGS (Bulk)
  ===================================================== */
  async insertMany(logs) {
    return GenerationLog.insertMany(logs);
  }

  /* =====================================================
     📈 RAW DATA FOR AGGREGATION PIPELINES
  ===================================================== */
  async findForAggregation(plantId, start, end) {
    return GenerationLog.aggregate([
      {
        $match: {
          plant_id: plantId,
          timestamp: { $gte: start, $lte: end }
        }
      }
    ]);
  }
async findLatestByPlant(plantId) {
  // Step 1: find latest timestamp
  const latestDoc = await GenerationLog
    .find({ plant_id: plantId })
    .sort({ timestamp: -1 })
    .limit(1)
    .lean();

  if (!latestDoc.length) return null;
  const latestTimestamp = latestDoc[0].timestamp;

  // Step 2: aggregate all inverters at that timestamp
  const aggregated = await GenerationLog.aggregate([
    { $match: { plant_id: plantId, timestamp: latestTimestamp } },
    {
      $group: {
        _id: null,
        power_kw: { $sum: "$power_kw" },
        energy_kwh: { $sum: "$energy_kwh" }
      }
    }
  ]);

  return aggregated[0] || { power_kw: 0, energy_kwh: 0 };
}
async findLatestByInverter(inverterId) {
  return GenerationLog
    .findOne({ inverter_id: inverterId })
    .sort({ timestamp: -1 })
    .lean();
}
}