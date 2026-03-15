import mongoose from "mongoose";
import { plantRepository } from "../repositories/plant.repository.js";
import GenerationLog from "../models/GenerationLog.js";
import DailyForecast from "../models/DailyForecast.js";
import Inverter from "../models/Inverter.js";
import Battery from "../models/Batteries.js";
import AiKpiScore from "../models/AiKpiScore.js";
import CarbonImpactSummary from "../models/CarbonImpactSummary.js";
import PerformanceMetrics from "../models/PerformanceMetrics.js";
import Alert from "../models/Alert.js";

export class PlantService {

  /* ========== INTERNAL HELPERS ========== */

  async validateAccess(plantId, user) {
    const plant = await plantRepository.findById(
      plantId,
      user.organizationId
    );
    if (!plant) {
      const error = new Error("Plant not found or access denied");
      error.statusCode = 404;
      throw error;
    }
    return plant;
  }

  parseDateRange(query) {
    const from = query.from ? new Date(query.from) : null;
    const to = query.to ? new Date(query.to) : null;
    return { from, to };
  }

  // configuration
    async getPlantConfiguration(plantId, user) {
    // Optional: validate plant access for user
    const config = await plantRepository.getConfiguration(plantId);
    if (!config) {
      const err = new Error("Plant not found");
      err.statusCode = 404;
      throw err;
    }
    return config;
  }

  async createPlantConfiguration(plantId, payload, user) {
    // payload = { mapping: { inverters: [], batteries: [], weather_sensors: [], grid_meters: [] } }
    if (!payload.mapping) {
      const err = new Error("Mapping is required");
      err.statusCode = 400;
      throw err;
    }

    return plantRepository.createConfiguration(plantId, payload.mapping);
  }

  async updatePlantConfiguration(plantId, payload, user) {
    if (!payload.mapping) {
      const err = new Error("Mapping is required");
      err.statusCode = 400;
      throw err;
    }

    return plantRepository.updateConfiguration(plantId, payload.mapping);
  }
  /* ========== BASIC CRUD ========== */

  async getAllPlants(user) {
    return plantRepository.findAllByOrganization(user.organizationId);
  }

  async getPlantById(id, user) {
    return this.validateAccess(id, user);
  }

  async createPlant(data, user) {
    return plantRepository.create({
      ...data,
      organization_id: user.organizationId
    });
  }

async getPlantByIdWithSolarTrendAndDeviation(plantId, user, date) {
  console.log("-----------?", plantId, user)
    const plant = await this.validateAccess(plantId, user);
    if (!plant) throw new Error("Plant not found");

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    const plantObjectId = new mongoose.Types.ObjectId(plantId);

    // Aggregate actual energy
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

    // Fetch forecast
    const forecast = await DailyForecast.findOne({ plant_id: plantObjectId, date: startOfDay }).lean();
    const forecastEnergy = forecast ? forecast.expected_generation_kwh : 0;

    const deviationPct = forecastEnergy
      ? parseFloat(((actualEnergy - forecastEnergy) / forecastEnergy * 100).toFixed(2))
      : 0;

    return {
      ...plant,
      solarGenerationTrend: {
        date: startOfDay,
        actual_energy_kwh: actualEnergy,
        forecast_energy_kwh: forecastEnergy,
        deviationPct
      }
    };
  };

  async getInverterCount(plantId) {
    return await Inverter.countDocuments({ plant_id: plantId });
  };

  async getBatteryCount(plantId) {
    return await Battery.countDocuments({ plant_id: plantId });
  };

  async getAiKpiScore(plantId, date) {
    return await AiKpiScore.findOne({ plant_id: plantId, date }).lean();
  };

  async getCarbonImpactSummary(plantId, date) {
    return await CarbonImpactSummary.findOne({ plant_id: plantId, date }).lean();
  };

  async getPerformanceMetrics(plantId, date) {
    return await PerformanceMetrics.findOne({ plant_id: plantId, date }).lean();
  };

  async getActiveAlertsCount(plantId) {
    return await Alert.countDocuments({ plant_id: plantId, status: "ACTIVE" });
  }

  async updatePlant(id, data, user) {
    await this.validateAccess(id, user);
    return plantRepository.update(id, user.organizationId, data);
  }

  async deletePlant(id, user) {
    await this.validateAccess(id, user);
    return plantRepository.softDelete(id, user.organizationId);
  }

  /* ========== DASHBOARD & KPI ========== */

  async getOverview(id, user) {
    return this.validateAccess(id, user);
  }

  async getKpi(id, user) {
    return this.validateAccess(id, user);
  }

  async getSummary(id, query, user) {
    await this.validateAccess(id, user);
    const { from, to } = this.parseDateRange(query);
    return { plantId: id, from, to };
  }

  async exportReport(id, query, user) {
    await this.validateAccess(id, user);
    return { message: "Report generation initiated" };
  }

  /* ========== LIVE ========== */

  async getLiveStatus(id, user) {
    await this.validateAccess(id, user);
    return { plantId: id, status: "LIVE_SNAPSHOT_PLACEHOLDER" };
  }

  async getLiveAlertCount(id, user) {
    await this.validateAccess(id, user);
    return { plantId: id, activeAlerts: 0 };
  }

  async getAlertStats(id, user) {
    await this.validateAccess(id, user);
    return { plantId: id, slaBreachPercent: 0 };
  }

  /* ========== TIMESERIES ========== */

  async getGenerationTrend(id, query, user) {
    await this.validateAccess(id, user);
    return { plantId: id, trend: [] };
  }

  async getConsumptionTrend(id, query, user) {
    await this.validateAccess(id, user);
    return { plantId: id, trend: [] };
  }

  async getGridTrend(id, query, user) {
    await this.validateAccess(id, user);
    return { plantId: id, trend: [] };
  }

  async getUnifiedTimeseries(id, query, user) {
    await this.validateAccess(id, user);
    return { plantId: id, metrics: query.metrics?.split(",") || [] };
  }

  /* ========== ESG / AI / BILLING (Stub Ready) ========== */

  async getCarbonImpact(id, query, user) {
    await this.validateAccess(id, user);
    return { plantId: id, avoidedEmissions: 0 };
  }

  async getForecast(id, query, user) {
    await this.validateAccess(id, user);
    return { plantId: id, forecast: [] };
  }

  async getAiScore(id, query, user) {
    await this.validateAccess(id, user);
    return { plantId: id, score: 0 };
  }

  async getBillingSummary(id, query, user) {
    await this.validateAccess(id, user);
    return { plantId: id, billing: {} };
  }

  async getAuditLogs(id, query, user) {
    await this.validateAccess(id, user);
    return { plantId: id, logs: [] };
  }
}

export const plantService = new PlantService();