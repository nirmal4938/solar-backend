// =====================================================
// 🔄 ENERGY FLOW REPOSITORY
// Enterprise Class-Based Repository
// =====================================================

import GenerationLog from "../models/GenerationLog.js";
import ConsumptionLog from "../models/ConsumptionLog.js";
import GridLog from "../models/GridLog.js";

export class EnergyFlowRepository {

  /* =====================================================
     15-MIN ENERGY FLOW (GENERATION vs DEMAND vs GRID)
  ===================================================== */
  async findDayEnergyFlow(plantId, start, end, order = "asc") {

    const sortOrder = order === "asc" ? 1 : -1;

    const [generation, consumption, grid] = await Promise.all([

      // 🔹 GENERATION
      GenerationLog.aggregate([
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
      ]),

      // 🔹 CONSUMPTION
      ConsumptionLog.aggregate([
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
            demand_kw: { $avg: "$load_kw" }
          }
        },
        { $sort: { interval: sortOrder } }
      ]),

      // 🔹 GRID
      GridLog.aggregate([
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
      ])
    ]);

    return {
      generation,
      consumption,
      grid
    };
  }
}