import Inverter from "../models/Inverter.js";
import mongoose from "mongoose";
import { DateTime } from "luxon";

import Plant from "../models/Plant.js";
import GenerationLog from "../models/GenerationLog.js";

import { GenerationRepository } from "../repositories/generationRepo.js";
import { GridRepository } from "../repositories/gridRepo.js";
import { WeatherRepository } from "../repositories/weatherRepo.js";
import { alertRepo } from "../repositories/alertRepo.js";
import { InverterRepository } from "../repositories/inverterRepo.js";

import DailyEnergySummary from "../models/DailyEnergySummary.js";
import PerformanceMetrics from "../models/PerformanceMetrics.js";
import DailyForecast from "../models/DailyForecast.js";
import ForecastDeviation from "../models/ForecastDeviation.js";
import CarbonImpactSummary from "../models/CarbonImpactSummary.js";
import AiKpiScore from "../models/AiKpiScore.js";

const INTERVAL_MINUTES = 15;
const CO2_FACTOR = 0.82;
const TARIFF_EXPORT = 4;
const TARIFF_IMPORT = 8;
const generationRepository = new GenerationRepository();
const gridRepository = new GridRepository(); 
const weatherRepository = new WeatherRepository();
const inverterRepository = new InverterRepository();
export const generationService = {

  async getDayDataWithKpi(plantId, date, tz) {

    const objectPlantId = new mongoose.Types.ObjectId(plantId);

    const start = DateTime.fromISO(date, { zone: tz })
      .startOf("day")
      .toUTC()
      .toJSDate();

    const end = DateTime.fromISO(date, { zone: tz })
      .endOf("day")
      .toUTC()
      .toJSDate();

    const plant = await Plant.findById(plantId);
    if (!plant) throw new Error("Plant not found");

    /* ==================================================
       FETCH ALL SOURCES IN PARALLEL
    ================================================== */
    const [
      generationData,
      gridData,
      weatherData,
      inverterContributionRaw
    ] = await Promise.all([
      generationRepository.findDayTimeSeries(objectPlantId, start, end),
      gridRepository.findDayTimeSeries(objectPlantId, start, end),
      weatherRepository.findDayTimeSeries(objectPlantId, start, end),
      generationRepository.getInverterContribution(objectPlantId, start, end)
    ]);

    /* ==================================================
       MERGE BY TIMESTAMP
    ================================================== */

    const map = new Map();

    // Generation
    generationData.forEach(d => {
      map.set(d._id.toISOString(), {
        timestamp: d._id,
        power_kw: d.power_kw || 0,
        energy_kwh: d.energy_kwh || 0,
        import_kw: 0,
        export_kw: 0,
        irradiance_wm2: 0
      });
    });

    // Grid
    gridData.forEach(d => {
      const key = d._id.toISOString();
      if (!map.has(key)) {
        map.set(key, {
          timestamp: d._id,
          power_kw: 0,
          energy_kwh: 0,
          import_kw: 0,
          export_kw: 0,
          irradiance_wm2: 0
        });
      }
      const item = map.get(key);
      item.import_kw = d.import_kw || 0;
      item.export_kw = d.export_kw || 0;
    });

    // Weather
    weatherData.forEach(d => {
      const key = d._id.toISOString();
      if (!map.has(key)) {
        map.set(key, {
          timestamp: d._id,
          power_kw: 0,
          energy_kwh: 0,
          import_kw: 0,
          export_kw: 0,
          irradiance_wm2: 0
        });
      }
      const item = map.get(key);
      item.irradiance_wm2 = d.irradiance_wm2 || 0;
    });

    const timeSeries = Array.from(map.values())
      .sort((a, b) => a.timestamp - b.timestamp)
      .map(d => ({
        timestamp: d.timestamp,
        power_kw: Number(d.power_kw.toFixed(2)),
        energy_kwh: Number(d.energy_kwh.toFixed(3)),
        import_kw: Number(d.import_kw.toFixed(2)),
        export_kw: Number(d.export_kw.toFixed(2)),
        irradiance_wm2: Number(d.irradiance_wm2.toFixed(2))
      }));

    if (!timeSeries.length) {
      return {
        timeSeries: [],
        inverterContribution: [],
        totalEnergy: 0,
        peakPower: 0,
        currentPower: 0,
        availability: 0
      };
    }

    /* ==================================================
       CORE KPIs
    ================================================== */

    const totalEnergy =
      timeSeries.reduce((s, d) => s + d.energy_kwh, 0);

    const peakPower =
      Math.max(...timeSeries.map(d => d.power_kw));

    const currentPower =
      timeSeries[timeSeries.length - 1]?.power_kw || 0;

    /* ==================================================
       AVAILABILITY
    ================================================== */

    const inverterCount =
      await Inverter.countDocuments({ plant_id: plantId });

    const possiblePoints =
      inverterCount * (24 * 60 / INTERVAL_MINUTES);

    const actualPoints =
      await GenerationLog.countDocuments({
        plant_id: plantId,
        timestamp: { $gte: start, $lte: end }
      });

    const availability =
      possiblePoints > 0
        ? (actualPoints / possiblePoints) * 100
        : 0;

    /* ==================================================
       PERFORMANCE KPIs
    ================================================== */

    const capacityKw = plant.capacity_kw;

    const specificYield =
      capacityKw > 0 ? totalEnergy / capacityKw : 0;

    const cuf =
      capacityKw > 0
        ? (totalEnergy / (capacityKw * 24)) * 100
        : 0;

    const performanceRatio =
      specificYield > 0
        ? (specificYield / 5) * 100
        : 0;

    /* ==================================================
       GRID METRICS
    ================================================== */

    const totalImport =
      timeSeries.reduce((s, d) => s + d.import_kw, 0);

    const totalExport =
      timeSeries.reduce((s, d) => s + d.export_kw, 0);

    const selfConsumptionPct =
      totalEnergy > 0
        ? ((totalEnergy - totalExport) / totalEnergy) * 100
        : 0;

    /* ==================================================
       FINANCIAL
    ================================================== */

    const revenueToday = totalExport * TARIFF_EXPORT;
    const savingsToday =
      (totalEnergy - totalExport) * TARIFF_IMPORT;

    const netBillProjection =
      savingsToday + revenueToday;

    /* ==================================================
       SUSTAINABILITY
    ================================================== */

    const co2Saved =
      totalEnergy * CO2_FACTOR;

    /* ==================================================
       INVERTER CONTRIBUTION
    ================================================== */

    const inverterTotalEnergy =
      inverterContributionRaw.reduce(
        (s, d) => s + d.total_energy,
        0
      );

    const inverterContribution =
      inverterContributionRaw.map(d => ({
        inverter_id: d._id,
        energy_kwh: Number(d.total_energy.toFixed(2)),
        contribution_pct:
          inverterTotalEnergy > 0
            ? Number(
                ((d.total_energy / inverterTotalEnergy) * 100)
                  .toFixed(2)
              )
            : 0
      }));

    /* ==================================================
       FINAL RESPONSE
    ================================================== */
const latestConsumption = timeSeries[timeSeries.length - 1];

const latestGeneration = await generationRepository.findLatestByPlant(objectPlantId);
const latestGrid = await gridRepository.findLatestByPlant(objectPlantId);
const activeAlerts = await alertRepo.findActiveByPlant(objectPlantId);
const inverterStatuses = await inverterRepository.findByPlant(objectPlantId);

// ---------- DERIVED VALUES ----------

const solarPower = latestGeneration?.power_kw || 0;
const loadPower = latestConsumption?.load_kw || 0;

const gridImport = latestGrid?.import_kw || 0;
const gridExport = latestGrid?.export_kw || 0;

const gridPower = gridImport > 0 ? gridImport : -gridExport;

const batteryPower = solarPower - loadPower - gridPower;
const soc = 64.3; // until BESS logs exist

// ---------- FLOWS ----------

const flows = {
  solarToLoad: Math.min(solarPower, loadPower),
  batteryToLoad: batteryPower > 0 ? batteryPower : 0,
  gridToLoad: gridImport,

  solarToBattery: batteryPower < 0 ? Math.abs(batteryPower) : 0,
  solarToGrid: solarPower > loadPower ? solarPower - loadPower : 0,
  batteryToGrid: 0
};

// ---------- HEALTH SCORE ----------

const criticalAlarms = activeAlerts.filter(a => a.severity === "HIGH").length;
const activeAlarms = activeAlerts.length;

const inverterFault = inverterStatuses.some(i => i.status === "FAULT");

const overallScore =
  100
  - criticalAlarms * 10
  - (inverterFault ? 15 : 0);

// ---------- SCADA SNAPSHOT ----------

const scada_data = {
  timestamp: new Date().toISOString(),

  nodes: {
    solar: {
      id: latestGeneration?.inverter_id || "SOLAR-INV-01",
      power: solarPower,
      voltage: latestGeneration?.voltage_v || 0,
      current: latestGeneration?.current_a || 0,
      frequency: latestGeneration?.frequency_hz || 50,
      status: inverterFault ? "fault" : "online",
      health: 96,
      alarms: activeAlerts.filter(a => a.alert_type === "SOLAR")
    },

    load: {
      id: "MAIN-LOAD-01",
      power: loadPower,
      voltage: latestConsumption?.voltage_v || 0,
      current: latestConsumption?.current_a || 0,
      powerFactor: latestConsumption?.power_factor || 1,
      status: criticalAlarms > 0 ? "critical" : "normal",
      health: 92,
      alarms: activeAlerts.filter(a => a.alert_type === "LOAD")
    },

    battery: {
      id: "BESS-01",
      soc,
      power: batteryPower,
      voltage: 750,
      current: 100,
      temperature: 32,
      chargeMode: batteryPower > 0 ? "discharging" : "charging",
      health: 88,
      alarms: activeAlerts.filter(a => a.alert_type === "BATTERY")
    },

    grid: {
      id: "GRID-UTILITY-01",
      power: gridPower,
      voltage: latestConsumption?.voltage_v || 415,
      frequency: latestGeneration?.frequency_hz || 50,
      direction: gridImport > 0 ? "import" : "export",
      status: "online",
      health: 99,
      alarms: activeAlerts.filter(a => a.alert_type === "GRID")
    }
  },

  flows,

  systemHealth: {
    overallScore: Math.max(0, overallScore),
    activeAlarms,
    criticalAlarms,
    lastUpdated: new Date().toISOString()
  }
};

/* ==================================================
   INTELLIGENCE TABLES (PRE-COMPUTED CRON DATA)
================================================== */

const isoDate = DateTime.fromISO(date, { zone: tz })
  .startOf("day")
  .toJSDate();

const [
  dailySummary,
  performanceMetrics,
  forecast,
  forecastDeviation,
  carbonImpact,
  aiScore
] = await Promise.all([
  DailyEnergySummary.findOne({ plant_id: plantId, date: isoDate }).lean(),
  PerformanceMetrics.findOne({ plant_id: plantId, date: isoDate }).lean(),
  DailyForecast.findOne({ plant_id: plantId, date: isoDate }).lean(),
  ForecastDeviation.findOne({ plant_id: plantId, date: isoDate }).lean(),
  CarbonImpactSummary.findOne({ plant_id: plantId, date: isoDate }).lean(),
  AiKpiScore.findOne({ plant_id: plantId, date: isoDate }).lean()
]);
    return {
      timeSeries,
      scada_data,
      inverterContribution,

      totalEnergy: Number(totalEnergy.toFixed(2)),
      peakPower: Number(peakPower.toFixed(2)),
      currentPower: Number(currentPower.toFixed(2)),
      availability: Number(availability.toFixed(2)),

      performanceRatio: Number(performanceRatio.toFixed(2)),
      specificYield: Number(specificYield.toFixed(2)),
      cuf: Number(cuf.toFixed(2)),

      co2Saved: Number(co2Saved.toFixed(2)),

      selfConsumptionPct: Number(selfConsumptionPct.toFixed(2)),
      gridImport: Number(totalImport.toFixed(2)),
      gridExport: Number(totalExport.toFixed(2)),

      revenueToday: Number(revenueToday.toFixed(2)),
      savingsToday: Number(savingsToday.toFixed(2)),
      netBillProjection: Number(netBillProjection.toFixed(2)),
          /* ------------------ DAILY TABLES ------------------ */
      dailySummary: dailySummary || null,
      performanceMetrics: performanceMetrics || null,

      /* ------------------ FORECAST ------------------ */
      forecast: forecast || null,
      forecastDeviation: forecastDeviation || null,

      /* ------------------ CARBON ------------------ */
      carbonImpact: carbonImpact || null,

      /* ------------------ AI ------------------ */
      aiKpiScore: aiScore || null
    };
    
  },

_emptyResponse() {
  return {
    timeSeries: [],
    totalEnergy: 0,
    peakPower: 0,
    currentPower: 0,
    availability: 0,
    performanceRatio: 0,
    specificYield: 0,
    cuf: 0,
    co2Saved: 0,
    selfConsumptionPct: 0,
    gridImport: 0,
    gridExport: 0,
    revenueToday: 0,
    savingsToday: 0,
    netBillProjection: 0
  };
},
  async logGeneration(data) {
    return GenerationRepository.insert(data);
  },

  // async getDayLogs(plantId, date, tz) {
  //   const start = DateTime.fromISO(date, { zone: tz })
  //   .startOf("day")
  //   .toUTC()
  //   .toJSDate();
  //   const end = DateTime.fromISO(date, { zone: tz })
  //   .endOf("day")
  //   .toUTC()
  //   .toJSDate();

  //   return generationRepo.findByPlantAndDate(
  //     plantId,
  //     start,
  //     end
  //   );
  // },


  // 🔥 NEW METHOD
  async backfillFullDay(plantId, date) {
    const startOfDay = new Date(
      `${date}T00:00:00`
    );

    const inverters = await Inverter.find({
      plant_id: plantId
    });

    const logsToInsert = [];

    for (let i = 0; i < 96; i++) {
      const timestamp = new Date(
        startOfDay.getTime() +
          i * INTERVAL_MINUTES * 60 * 1000
      );

      for (const inv of inverters) {
        const power_kw =
          inv.status === "ON"
            ? generateSolarPower(
                inv.capacity_kw,
                timestamp
              )
            : 0;

        const energy_kwh = Number(
          (power_kw * INTERVAL_HOURS).toFixed(3)
        );

        const voltage_v =
          415 + (Math.random() - 0.5) * 40;

        const frequency_hz =
          49.8 + Math.random() * 0.4;

        const log = {
          plant_id: inv.plant_id,
          inverter_id: inv._id,
          timestamp,
          power_kw,
          energy_kwh,
          voltage_v,
          frequency_hz,
          status:
            power_kw === 0
              ? "IDLE"
              : "GENERATING"
        };

        logsToInsert.push(log);

        // 🔥 Run SCADA engine
        await processTelemetry({
          plant_id: inv.plant_id,
          inverter_id: inv._id,
          power_kw,
          voltage_v,
          frequency_hz,
          status: inv.status,
          capacity_kw: inv.capacity_kw
        });
      }
    }

    await GenerationRepository.insertMany(logsToInsert);

    return {
      totalLogs: logsToInsert.length,
      inverters: inverters.length
    };
  }
};