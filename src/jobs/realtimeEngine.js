import mongoose from "mongoose";
import cron from "node-cron";

import Plant from "../models/Plant.js";
import Inverter from "../models/Inverter.js";
import GenerationLog from "../models/GenerationLog.js";
import ConsumptionLog from "../models/ConsumptionLog.js";
import GridLog from "../models/GridLog.js";
import WeatherLog from "../models/WeatherLog.js";
import AlertRule from "../models/AlertRule.js";
import Alert from "../models/Alert.js";
import DailyEnergySummary from "../models/DailyEnergySummary.js";
import BillingSummary from "../models/BillingSummary.js";
import TariffConfig from "../models/TariffConfig.js";

const MONGO_URI = process.env.MONGO_URI;

const SIM_INTERVAL_MINUTES = parseInt(process.env.SIM_INTERVAL_MINUTES || 2);

function getSolarFactor(date, latitude) {
  const hour = date.getHours() + date.getMinutes() / 60;
  const sunrise = 6;
  const sunset = 18;

  if (hour < sunrise || hour > sunset) return 0;

  const normalized = (hour - sunrise) / (sunset - sunrise);
  return Math.sin(Math.PI * normalized);
}

function evaluateExpression(expression, context) {
  try {
    const fn = new Function(...Object.keys(context), `return ${expression}`);
    return fn(...Object.values(context));
  } catch {
    return false;
  }
}

async function runSimulationCycle() {
  const plants = await Plant.find({});
  const timestamp = new Date();

  for (const plant of plants) {
    const inverters = await Inverter.find({ plant_id: plant._id });

    if (!inverters.length) continue;

    // -----------------------------
    // PHASE 1 — WEATHER + GENERATION
    // -----------------------------
    const solarFactor = getSolarFactor(timestamp, plant.latitude);
    const irradiance = solarFactor * 1000;

    await WeatherLog.create({
      plant_id: plant._id,
      timestamp,
      irradiance_wm2: irradiance,
      temperature_c: 25 + solarFactor * 10,
      wind_speed_ms: 2 + solarFactor * 3
    });

    let totalGeneration = 0;

    for (const inv of inverters) {
      const efficiency = 0.95;
      const power =
        inv.status === "ON"
          ? inv.capacity_kw * solarFactor * efficiency
          : 0;

      totalGeneration += power;

      await GenerationLog.create({
        plant_id: plant._id,
        inverter_id: inv._id,
        timestamp,
        power_kw: power,
        energy_kwh: power * (SIM_INTERVAL_MINUTES / 60),
        voltage_v: 400,
        current_a: power > 0 ? power / 0.4 : 0,
        frequency_hz: 50,
        temperature_c: 30,
        status: inv.status
      });
    }

    // -----------------------------
    // PHASE 1 — CONSUMPTION
    // -----------------------------
    const baseLoad = plant.capacity_kw * 0.6;
    const load =
      baseLoad *
      (0.8 + Math.random() * 0.4);

    await ConsumptionLog.create({
      plant_id: plant._id,
      timestamp,
      load_kw: load,
      energy_kwh: load * (SIM_INTERVAL_MINUTES / 60),
      voltage_v: 415,
      current_a: load / 0.415,
      power_factor: 0.95
    });

    // -----------------------------
    // PHASE 1 — GRID
    // -----------------------------
    const importKw = load > totalGeneration ? load - totalGeneration : 0;
    const exportKw = totalGeneration > load ? totalGeneration - load : 0;

    await GridLog.create({
      plant_id: plant._id,
      timestamp,
      import_kw: importKw,
      export_kw: exportKw,
      import_kwh: importKw * (SIM_INTERVAL_MINUTES / 60),
      export_kwh: exportKw * (SIM_INTERVAL_MINUTES / 60)
    });

    // -----------------------------
    // PHASE 2 — ALERT ENGINE
    // -----------------------------
    const rules = await AlertRule.find({
      plant_id: plant._id,
      is_active: true
    });

    for (const rule of rules) {
      const context = {
        power_kw: totalGeneration,
        load_kw: load
      };

      const triggered = evaluateExpression(
        rule.condition_expression,
        context
      );

      if (triggered) {
        const existing = await Alert.findOne({
          plant_id: plant._id,
          rule_id: rule._id,
          status: "ACTIVE"
        });

        if (!existing) {
          await Alert.create({
            plant_id: plant._id,
            rule_id: rule._id,
            alert_type: rule.rule_name,
            severity: rule.severity,
            status: "ACTIVE",
            message: `Rule triggered: ${rule.rule_name}`,
            triggered_at: timestamp
          });
        }
      }
    }
  }
}

async function runDailyAggregation() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const plants = await Plant.find({});

  for (const plant of plants) {
    const logs = await GenerationLog.find({
      plant_id: plant._id,
      timestamp: { $gte: today }
    });

    const total = logs.reduce((sum, l) => sum + l.energy_kwh, 0);
    const peak = Math.max(...logs.map(l => l.power_kw), 0);

    await DailyEnergySummary.updateOne(
      { plant_id: plant._id, date: today },
      {
        plant_id: plant._id,
        date: today,
        total_generation_kwh: total,
        peak_generation_kw: peak
      },
      { upsert: true }
    );
  }
}

async function runBillingAggregation() {
  const plants = await Plant.find({});

  for (const plant of plants) {
    const tariff = await TariffConfig.findOne({
      plant_id: plant._id
    });

    if (!tariff) continue;

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const gridLogs = await GridLog.find({
      plant_id: plant._id,
      timestamp: { $gte: monthStart }
    });

    const totalImport = gridLogs.reduce(
      (sum, g) => sum + g.import_kwh,
      0
    );

    const totalExport = gridLogs.reduce(
      (sum, g) => sum + g.export_kwh,
      0
    );

    await BillingSummary.updateOne(
      { plant_id: plant._id, billing_month: monthStart },
      {
        plant_id: plant._id,
        billing_month: monthStart,
        total_import_kwh: totalImport,
        total_export_kwh: totalExport,
        import_cost: totalImport * tariff.import_rate_per_kwh,
        export_credit: totalExport * tariff.export_rate_per_kwh,
        net_bill_amount:
          totalImport * tariff.import_rate_per_kwh -
          totalExport * tariff.export_rate_per_kwh
      },
      { upsert: true }
    );
  }
}

export async function startRealtimeEngine() {
  await mongoose.connect(MONGO_URI);

  cron.schedule(`*/${SIM_INTERVAL_MINUTES} * * * *`, async () => {
    await runSimulationCycle();
  });

  cron.schedule("5 0 * * *", async () => {
    await runDailyAggregation();
  });

  cron.schedule("10 0 1 * *", async () => {
    await runBillingAggregation();
  });

  console.log("🚀 Enterprise Realtime Engine Started");
}