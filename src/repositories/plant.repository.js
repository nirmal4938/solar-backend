// plant.repository.js
import mongoose from "mongoose";
import Plant from "../models/Plant.js";
import DailyForecast from "../models/DailyForecast.js";
import ForecastDeviation from "../models/ForecastDeviation.js";
import GenerationLog from "../models/GenerationLog.js";
import Inverter from "../models/Inverter.js";
import Battery from "../models/Batteries.js";
export class PlantRepository {

    async getConfiguration(plantId) {
    const _id = new mongoose.Types.ObjectId(plantId);

    const plant = await Plant.findById(_id).lean();
    if (!plant) return null;

    const [inverters, batteries, weather_sensors, grid_meters] = await Promise.all([
      Inverter.find({ plant_id: _id }).lean(),
      Battery.find({ plant_id: _id }).lean(),
      // WeatherSensor.find({ plant_id: _id }).lean(),
      // GridMeter.find({ plant_id: _id }).lean()
    ]);

    return {
      plant,
      inverters,
      batteries,
      weather_sensors,
      grid_meters
    };
  }

  async createConfiguration(plantId, mapping) {
    const _id = new mongoose.Types.ObjectId(plantId);

    // Assign plant_id to each selected infra
    const updateTasks = [];

    if (mapping.inverters?.length) {
      updateTasks.push(
        Inverter.updateMany(
          { _id: { $in: mapping.inverters.map(id => new mongoose.Types.ObjectId(id)) } },
          { plant_id: _id }
        )
      );
    }

    if (mapping.batteries?.length) {
      updateTasks.push(
        Battery.updateMany(
          { _id: { $in: mapping.batteries.map(id => new mongoose.Types.ObjectId(id)) } },
          { plant_id: _id }
        )
      );
    }

    if (mapping.weather_sensors?.length) {
      updateTasks.push(
        WeatherSensor.updateMany(
          { _id: { $in: mapping.weather_sensors.map(id => new mongoose.Types.ObjectId(id)) } },
          { plant_id: _id }
        )
      );
    }

    if (mapping.grid_meters?.length) {
      updateTasks.push(
        GridMeter.updateMany(
          { _id: { $in: mapping.grid_meters.map(id => new mongoose.Types.ObjectId(id)) } },
          { plant_id: _id }
        )
      );
    }

    await Promise.all(updateTasks);

    return this.getConfiguration(plantId);
  }

  async updateConfiguration(plantId, mapping) {
    const _id = new mongoose.Types.ObjectId(plantId);

    // Remove previous mapping first
    const clearTasks = [
      Inverter.updateMany({ plant_id: _id }, { $unset: { plant_id: "" } }),
      Battery.updateMany({ plant_id: _id }, { $unset: { plant_id: "" } }),
      // WeatherSensor.updateMany({ plant_id: _id }, { $unset: { plant_id: "" } }),
      // GridMeter.updateMany({ plant_id: _id }, { $unset: { plant_id: "" } })
    ];

    await Promise.all(clearTasks);

    // Reassign selected mapping
    return this.createConfiguration(plantId, mapping);
  }

  async findAllByOrganization(organizationId) {
    const orgId = new mongoose.Types.ObjectId(organizationId);

    return Plant.aggregate([
      { $match: { organization_id: orgId } },

      // Lookup inverters count
      {
        $lookup: {
          from: "inverters",
          let: { plantId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$plant_id", "$$plantId"] } } },
            { $count: "count" }
          ],
          as: "inverters"
        }
      },
      { $addFields: { inverter_count: { $arrayElemAt: ["$inverters.count", 0] } } },

      // Lookup batteries count
      {
        $lookup: {
          from: "batteries",
          let: { plantId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$plant_id", "$$plantId"] } } },
            { $count: "count" }
          ],
          as: "batteries"
        }
      },
      { $addFields: { battery_count: { $arrayElemAt: ["$batteries.count", 0] } } },

      // Latest daily generation
      {
        $lookup: {
          from: "daily_energy_summaries",
          let: { plantId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$plant_id", "$$plantId"] } } },
            { $sort: { date: -1 } },
            { $limit: 1 },
            { $project: { latest_generation_kwh: "$total_generation_kwh" } }
          ],
          as: "daily_summary"
        }
      },
      { $addFields: { latest_generation_kwh: { $arrayElemAt: ["$daily_summary.latest_generation_kwh", 0] } } },

      // Latest performance ratio
      {
        $lookup: {
          from: "performance_metrics",
          let: { plantId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$plant_id", "$$plantId"] } } },
            { $sort: { date: -1 } },
            { $limit: 1 },
            { $project: { performance_ratio: 1 } }
          ],
          as: "performance"
        }
      },
      { $addFields: { performance_ratio: { $arrayElemAt: ["$performance.performance_ratio", 0] } } },

      // Latest carbon impact summary
      {
        $lookup: {
          from: "carbon_impact_summaries",
          let: { plantId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$plant_id", "$$plantId"] } } },
            { $sort: { date: -1 } },
            { $limit: 1 },
            { $project: { avoided_emissions_kg: 1, trees_equivalent: 1 } }
          ],
          as: "carbon_summary"
        }
      },
      {
        $addFields: {
          avoided_emissions_kg: { $arrayElemAt: ["$carbon_summary.avoided_emissions_kg", 0] },
          trees_equivalent: { $arrayElemAt: ["$carbon_summary.trees_equivalent", 0] }
        }
      },

      // Latest AI KPI score
      {
        $lookup: {
          from: "ai_kpi_scores",
          let: { plantId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$plant_id", "$$plantId"] } } },
            { $sort: { date: -1 } },
            { $limit: 1 },
            { $project: { energy_efficiency_score: 1 } }
          ],
          as: "ai_scores"
        }
      },
      { $addFields: { energy_efficiency_score: { $arrayElemAt: ["$ai_scores.energy_efficiency_score", 0] } } },

      // Active alerts count
      {
        $lookup: {
          from: "alerts",
          let: { plantId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$plant_id", "$$plantId"] },
                    { $eq: ["$status", "ACTIVE"] }
                  ]
                }
              }
            },
            { $count: "count" }
          ],
          as: "alerts_count"
        }
      },
      { $addFields: { active_alerts_count: { $arrayElemAt: ["$alerts_count.count", 0] } } },

      // Default 0 for nulls
      {
        $addFields: {
          inverter_count: { $ifNull: ["$inverter_count", 0] },
          battery_count: { $ifNull: ["$battery_count", 0] },
          latest_generation_kwh: { $ifNull: ["$latest_generation_kwh", 0] },
          performance_ratio: { $ifNull: ["$performance_ratio", 0] },
          avoided_emissions_kg: { $ifNull: ["$avoided_emissions_kg", 0] },
          trees_equivalent: { $ifNull: ["$trees_equivalent", 0] },
          energy_efficiency_score: { $ifNull: ["$energy_efficiency_score", 0] },
          active_alerts_count: { $ifNull: ["$active_alerts_count", 0] }
        }
      },

      { $sort: { created_at: -1 } }
    ]);
  }
  async find(filter = {}) {
    return Plant.find(filter).lean();
  }

  async findById(id, organizationId) {
    console.log("id, org", id, organizationId)
    const orgId = new mongoose.Types.ObjectId(organizationId);
    return Plant.findOne({ _id: id, organization_id: orgId }).lean();
  }

async getSolarTrendWithDeviation(plantId, date) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const plantObjectId = new mongoose.Types.ObjectId(plantId);

  // 1️⃣ Aggregate actual generation for the day (cumulative)
  const actual = await GenerationLog.aggregate([
    { $match: { plant_id: plantObjectId, timestamp: { $gte: startOfDay, $lte: endOfDay } } },
    {
      $group: {
        _id: null,
        total_energy_kwh: { $sum: "$energy_kwh" },
        avg_power_kw: { $avg: "$power_kw" },
        peak_power_kw: { $max: "$power_kw" }
      }
    }
  ]);

  const actualEnergy = actual.length ? actual[0].total_energy_kwh : 0;
  const actualAvgPower = actual.length ? actual[0].avg_power_kw : 0;
  const actualPeakPower = actual.length ? actual[0].peak_power_kw : 0;

  // 2️⃣ Fetch daily forecast
  const forecast = await DailyForecast.findOne({ plant_id: plantObjectId, date: startOfDay }).lean();
  const forecastEnergy = forecast ? forecast.expected_generation_kwh : 0;
  const forecastPeak = forecast ? forecast.expected_peak_kw : 0;

  // 3️⃣ Calculate deviation
  const deviationPct = forecastEnergy
    ? parseFloat(((actualEnergy - forecastEnergy) / forecastEnergy * 100).toFixed(2))
    : 0;

  // 4️⃣ Return cumulative daily trend
  return {
    date: startOfDay,
    actual_energy_kwh: actualEnergy,
    actual_avg_power_kw: parseFloat(actualAvgPower?.toFixed(2) || 0),
    actual_peak_power_kw: parseFloat(actualPeakPower?.toFixed(2) || 0),
    forecast_energy_kwh: parseFloat(forecastEnergy?.toFixed(2) || 0),
    forecast_peak_kw: parseFloat(forecastPeak?.toFixed(2) || 0),
    deviationPct
  };
}
  async create(data) {
    return Plant.create(data);
  }

  async update(id, organizationId, updates) {
    const orgId = new mongoose.Types.ObjectId(organizationId);
    return Plant.findOneAndUpdate({ _id: id, organization_id: orgId }, updates, { new: true }).lean();
  }

  async softDelete(id, organizationId) {
    const orgId = new mongoose.Types.ObjectId(organizationId);
    return Plant.findOneAndUpdate(
      { _id: id, organization_id: orgId },
      { deleted: true, deleted_at: new Date() },
      { new: true }
    ).lean();
  }
}

export const plantRepository = new PlantRepository();