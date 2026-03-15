// =====================================================
// ⚡ CONSUMPTION REPOSITORY
// Enterprise Class-Based Repository
// =====================================================

import ConsumptionLog from "../models/ConsumptionLog.js";
import GenerationLog from "../models/GenerationLog.js";
import GridLog from "../models/GridLog.js";

export class ConsumptionRepository {

  /* =====================================================
     15-MIN DAY AGGREGATION (SCADA SAFE)
  ===================================================== */
  async findDayAggregation(plantId, start, end, order = "asc") {

    const sortOrder = order === "asc" ? 1 : -1;

    // 🔹 GENERATION
    const generation = await GenerationLog.aggregate([
      { $match: { plant_id: plantId, timestamp: { $gte: start, $lte: end } } },
      {
        $addFields: {
          interval: {
            $dateTrunc: { date: "$timestamp", unit: "minute", binSize: 15 }
          }
        }
      },
      {
        $group: {
          _id: "$interval",
          interval: { $first: "$interval" },
          generation_kw: { $avg: "$power_kw" }
        }
      },
      { $sort: { interval: sortOrder } }
    ]);

    // 🔹 CONSUMPTION
    const consumption = await ConsumptionLog.aggregate([
      { $match: { plant_id: plantId, timestamp: { $gte: start, $lte: end } } },
      {
        $addFields: {
          interval: {
            $dateTrunc: { date: "$timestamp", unit: "minute", binSize: 15 }
          }
        }
      },
      {
        $group: {
          _id: "$interval",
          interval: { $first: "$interval" },

          load_kw: { $avg: "$load_kw" },
          energy_kwh: { $sum: "$energy_kwh" },
          voltage_v: { $avg: "$voltage_v" },
          current_a: { $avg: "$current_a" },
          power_factor: { $avg: "$power_factor" }
        }
      },
      { $sort: { interval: sortOrder } }
    ]);

    // 🔹 GRID
    const grid = await GridLog.aggregate([
      { $match: { plant_id: plantId, timestamp: { $gte: start, $lte: end } } },
      {
        $addFields: {
          interval: {
            $dateTrunc: { date: "$timestamp", unit: "minute", binSize: 15 }
          }
        }
      },
      {
        $group: {
          _id: "$interval",
          interval: { $first: "$interval" },
          grid_import_kw: { $avg: "$import_kw" },
          grid_export_kw: { $avg: "$export_kw" }
        }
      },
      { $sort: { interval: sortOrder } }
    ]);

    // 🔹 FAST LOOKUP MAPS
    const genMap = new Map(generation.map(d => [new Date(d.interval).getTime(), d]));
    const conMap = new Map(consumption.map(d => [new Date(d.interval).getTime(), d]));
    const gridMap = new Map(grid.map(d => [new Date(d.interval).getTime(), d]));

    // 🔹 BUILD FULL 96 INTERVALS
    const timeSeries = [];
    const intervalMs = 15 * 60 * 1000;

    for (let t = start.getTime(); t <= end.getTime(); t += intervalMs) {

      const gen = genMap.get(t);
      const con = conMap.get(t);
      const grd = gridMap.get(t);

      timeSeries.push({
        timestamp: new Date(t),

        load_kw: Number(con?.load_kw?.toFixed(2) || 0),
        energy_kwh: Number(con?.energy_kwh?.toFixed(3) || 0),
        voltage_v: Number(con?.voltage_v?.toFixed(2) || 0),
        current_a: Number(con?.current_a?.toFixed(2) || 0),
        power_factor: Number(con?.power_factor?.toFixed(3) || 0),

        generation_kw: Number(gen?.generation_kw?.toFixed(2) || 0),
        grid_import_kw: Number(grd?.grid_import_kw?.toFixed(2) || 0),
        grid_export_kw: Number(grd?.grid_export_kw?.toFixed(2) || 0)
      });
    }

    return timeSeries;
  }

  /* =====================================================
     INSERT SINGLE LOG
  ===================================================== */
  async insert(log) {
    return ConsumptionLog.create(log);
  }

  /* =====================================================
     INSERT MANY LOGS
  ===================================================== */
  async insertMany(logs) {
    return ConsumptionLog.insertMany(logs);
  }
async findLatestByPlant(plantId) {
  const latestDoc = await ConsumptionLog
    .find({ plant_id: plantId })
    .sort({ timestamp: -1 })
    .limit(1)
    .lean();

  if (!latestDoc.length) return null;
  const latestTimestamp = latestDoc[0].timestamp;

  const aggregated = await ConsumptionLog.aggregate([
    { $match: { plant_id: plantId, timestamp: latestTimestamp } },
    {
      $group: {
        _id: null,
        load_kw: { $sum: "$load_kw" },
        energy_kwh: { $sum: "$energy_kwh" }
      }
    }
  ]);

  return aggregated[0] || { load_kw: 0, energy_kwh: 0 };
}
}