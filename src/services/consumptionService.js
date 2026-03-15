import { DateTime } from "luxon";
import { ConsumptionRepository } from "../repositories/consumptionRepository.js";
import mongoose from "mongoose";

const PF_THRESHOLD = 0.9;
const IMPORT_RATE = 8;
const DEMAND_RATE = 300;

export const consumptionService = {

  async getDayDataWithKpi(plantId, date, tz, order = "asc") {

    const start = DateTime.fromISO(date, { zone: tz })
      .startOf("day")
      .toUTC()
      .toJSDate();

    const end = DateTime.fromISO(date, { zone: tz })
      .endOf("day")
      .toUTC()
      .toJSDate();

    const objectPlantId = new mongoose.Types.ObjectId(plantId);

    const timeSeries = await ConsumptionRepository.findDayAggregation(
      objectPlantId,
      start,
      end,
      order
    );

    if (!timeSeries.length) {
      return {
        timeSeries: [],
        electrical: {},
        financial: {},
        risk: {}
      };
    }

    /* ==============================
       FILTER REAL DATA (ignore zero slots)
    =============================== */

    const activeSlots = timeSeries.filter(
      d => d.load_kw > 0 || d.energy_kwh > 0
    );

    if (!activeSlots.length) {
      return {
        timeSeries,
        electrical: {},
        financial: {},
        risk: {}
      };
    }

    /* ==============================
       ELECTRICAL KPIs
    =============================== */

    const totalConsumption =
      activeSlots.reduce((s, d) => s + d.energy_kwh, 0);

    const peakLoad =
      Math.max(...activeSlots.map(d => d.load_kw));

    const avgPowerFactor =
      activeSlots.reduce((s, d) => s + d.power_factor, 0) /
      activeSlots.length;

    const avgLoad =
      activeSlots.reduce((s, d) => s + d.load_kw, 0) /
      activeSlots.length;

    const loadFactor =
      peakLoad > 0 ? (avgLoad / peakLoad) * 100 : 0;

    const voltageMin =
      Math.min(...activeSlots.map(d => d.voltage_v));

    const voltageMax =
      Math.max(...activeSlots.map(d => d.voltage_v));

    /* ==============================
       FINANCIAL KPIs
    =============================== */

    const energyCost =
      totalConsumption * IMPORT_RATE;

    const demandCharges =
      peakLoad * DEMAND_RATE;

    const pfPenalty =
      avgPowerFactor < PF_THRESHOLD
        ? energyCost * 0.05
        : 0;

    const estimatedBill =
      energyCost + demandCharges + pfPenalty;

    /* ==============================
       RISK ENGINE
    =============================== */

    const lowPf =
      avgPowerFactor < PF_THRESHOLD;

    const voltageDeviation =
      voltageMin < 380 || voltageMax > 440;

    const peakDemandRisk =
      peakLoad > avgLoad * 1.5;

    /* ==============================
       FINAL RESPONSE
    =============================== */

    return {

      timeSeries, // direct from repo (correct)

      electrical: {
        totalConsumption: Number(totalConsumption.toFixed(2)),
        peakLoad: Number(peakLoad.toFixed(2)),
        avgPowerFactor: Number(avgPowerFactor.toFixed(2)),
        loadFactor: Number(loadFactor.toFixed(2)),
        voltageMin: Number(voltageMin.toFixed(2)),
        voltageMax: Number(voltageMax.toFixed(2))
      },

      financial: {
        energyCost: Number(energyCost.toFixed(2)),
        demandCharges: Number(demandCharges.toFixed(2)),
        pfPenalty: Number(pfPenalty.toFixed(2)),
        estimatedBill: Number(estimatedBill.toFixed(2))
      },

      risk: {
        lowPf,
        voltageDeviation,
        peakDemandRisk
      }
    }
  },
  async logConsumption(data) {
    return ConsumptionRepository.insert(data);
  },


  // Optional: Backfill consumption data similar to generation
  async backfillFullDay(plantId, date) {
    const startOfDay = new Date(`${date}T00:00:00`);

    // Example: generate dummy consumption data per 15-min interval
    const logsToInsert = [];
    for (let i = 0; i < 96; i++) {
      const timestamp = new Date(startOfDay.getTime() + i * INTERVAL_MINUTES * 60 * 1000);

      // Example random load
      const load_kw = Number((Math.random() * 50 + 10).toFixed(2)); 
      const energy_kwh = Number((load_kw * INTERVAL_HOURS).toFixed(3));

      logsToInsert.push({
        plant_id: plantId,
        timestamp,
        load_kw,
        energy_kwh,
        voltage_v: 415 + (Math.random() - 0.5) * 40,
        current_a: Number((load_kw / 415).toFixed(2)),
        power_factor: Number((0.8 + Math.random() * 0.2).toFixed(2)),
      });
    }

    await ConsumptionRepository.insertMany(logsToInsert);
    return { totalLogs: logsToInsert.length };
  },
};