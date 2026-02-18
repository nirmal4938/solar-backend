// src/jobs/realtimeGenerator.job.js

import Inverter from "../models/Inverter.js";
import GenerationLog from "../models/GenerationLog.js";
import { generateSolarPower } from "../simulators/solarGenerator.js";
import { roundToInterval } from "../utils/time.js";
import { logger } from "../utils/logger.js";
import { processTelemetry } from "../alert-engine/engine.js";

const INTERVAL_HOURS = 0.25;

export const realtimeGeneratorJob = async () => {
  const inverters = await Inverter.find({});
  const timestamp = roundToInterval(new Date());

  for (const inv of inverters) {
    const power_kw =
      inv.status === "ON"
        ? generateSolarPower(inv.capacity_kw)
        : 0;

    const energy_kwh = Number(
      (power_kw * INTERVAL_HOURS).toFixed(3)
    );

    const voltage_v = 415 + (Math.random() - 0.5) * 40;
    const frequency_hz = 49.8 + Math.random() * 0.4;

    const telemetry = {
      plant_id: inv.plant_id,
      inverter_id: inv._id,
      power_kw,
      voltage_v,
      frequency_hz,
      status: inv.status,
      capacity_kw: inv.capacity_kw
    };

    await GenerationLog.create({
      plant_id: inv.plant_id,
      inverter_id: inv._id,
      timestamp,
      power_kw,
      energy_kwh,
      voltage_v,
      frequency_hz,
      status:
        power_kw === 0 ? "IDLE" : "GENERATING"
    });

    // 🔥 SCADA Engine
    await processTelemetry(telemetry);
  }

  logger.info("Realtime generation + SCADA alert engine processed", {
    timestamp
  });
};