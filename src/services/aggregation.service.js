import GenerationLog from "../models/GenerationLog.js";
import ConsumptionLog from "../models/ConsumptionLog.js";
import GridLog from "../models/GridLog.js";
import Inverter from "../models/Inverter.js";
import DailyEnergySummary from "../models/DailyEnergySummary.js";
import PerformanceMetrics from "../models/PerformanceMetrics.js";

export async function aggregateDailyForPlant(plant, start, end) {
  const plantId = plant._id;

  const generation = await GenerationLog.aggregate([
    { $match: { plant_id: plantId, timestamp: { $gte: start, $lte: end } } },
    {
      $group: {
        _id: null,
        total_generation_kwh: { $sum: "$energy_kwh" },
        peak_generation_kw: { $max: "$power_kw" }
      }
    }
  ]);

  const consumption = await ConsumptionLog.aggregate([
    { $match: { plant_id: plantId, timestamp: { $gte: start, $lte: end } } },
    {
      $group: {
        _id: null,
        total_consumption_kwh: { $sum: "$energy_kwh" },
        peak_load_kw: { $max: "$load_kw" }
      }
    }
  ]);

  const grid = await GridLog.aggregate([
    { $match: { plant_id: plantId, timestamp: { $gte: start, $lte: end } } },
    {
      $group: {
        _id: null,
        total_import_kwh: { $sum: "$import_kwh" },
        total_export_kwh: { $sum: "$export_kwh" }
      }
    }
  ]);

  const gen = generation[0] || {};
  const con = consumption[0] || {};
  const grd = grid[0] || {};

  const inverterCount = await Inverter.countDocuments({
    plant_id: plantId,
    status: "ON"
  });

  const totalInverters = await Inverter.countDocuments({
    plant_id: plantId
  });

  const availability =
    totalInverters > 0
      ? (inverterCount / totalInverters) * 100
      : 0;

  const selfConsumption =
    gen.total_generation_kwh > 0
      ? ((gen.total_generation_kwh - grd.total_export_kwh) /
          gen.total_generation_kwh) *
        100
      : 0;

  const gridDependency =
    con.total_consumption_kwh > 0
      ? (grd.total_import_kwh /
          con.total_consumption_kwh) *
        100
      : 0;

  await DailyEnergySummary.findOneAndUpdate(
    { plant_id: plantId, date: start },
    {
      plant_id: plantId,
      date: start,
      total_generation_kwh: gen.total_generation_kwh || 0,
      peak_generation_kw: gen.peak_generation_kw || 0,
      total_consumption_kwh: con.total_consumption_kwh || 0,
      peak_load_kw: con.peak_load_kw || 0,
      total_import_kwh: grd.total_import_kwh || 0,
      total_export_kwh: grd.total_export_kwh || 0,
      self_consumption_pct: selfConsumption,
      grid_dependency_pct: gridDependency,
      net_energy_balance_kwh:
        (gen.total_generation_kwh || 0) -
        (con.total_consumption_kwh || 0),
      availability_pct: availability
    },
    { upsert: true }
  );

  // Performance ratio using irradiance physics:
  const performanceRatio =
    plant.capacity_kw > 0
      ? (gen.total_generation_kwh /
          (plant.capacity_kw * 24)) *
        100
      : 0;

  await PerformanceMetrics.findOneAndUpdate(
    { plant_id: plantId, date: start },
    {
      plant_id: plantId,
      date: start,
      performance_ratio: performanceRatio,
      specific_yield:
        gen.total_generation_kwh / plant.capacity_kw,
      load_factor: gridDependency,
      co2_saved_tonnes: 0
    },
    { upsert: true }
  );
}