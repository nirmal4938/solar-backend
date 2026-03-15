// src/jobs/realtimeGenerator.job.js
import Inverter from "../models/Inverter.js";
import GenerationLog from "../models/GenerationLog.js";
import Plant from "../models/Plant.js";
import { generateSolarPower } from "../simulators/solarGenerator.js";
import { roundToInterval } from "../utils/time.js";
import { logger } from "../utils/logger.js";
import { processTelemetry } from "../alert-engine/engine.js";
import { getWeatherForPlant } from "../services/weather.service.js";
import { injectFaults } from "../alert-engine/utils/simulationFaultInjector.js";

const INTERVAL_MINUTES = 2;
const INTERVAL_HOURS = INTERVAL_MINUTES / 60;

export const realtimeGeneratorJob = async () => {
  const timestamp = roundToInterval(new Date());

  const plants = await Plant.find({}).lean();
  for (const plant of plants) {
    const weather = await getWeatherForPlant({
      latitude: plant.latitude,
      longitude: plant.longitude
    });

    const inverters = await Inverter.find({ plant_id: plant._id });
    for (const inv of inverters) {

      // Ensure defaults for all fields
      const status = inv.status ?? "OFF";
      const capacity_kw = inv.capacity_kw ?? 0;
      const system_efficiency = inv.system_efficiency ?? 0.9;

      let power_kw =
        status === "ON"
          ? generateSolarPower({
              inverterCapacityKw: capacity_kw,
              solarIrradiance: weather.solarIrradiance ?? 0,
              cloudCover: weather.cloudCover ?? 0,
              temperature: weather.temperature ?? 25,
              systemEfficiency: system_efficiency,
              timestamp
            })
          : 0;

      let voltage_v = 395 + Math.random() * 10; // 395–405V
      let load_kw = 0;

      // Inject faults safely
      const injected = injectFaults({
        inverterId: inv._id?.toString(),
        timestamp,
        status,
        voltage_v,
        power_kw,
        capacity_kw
      });

      const finalStatus = injected.status ?? status;
      power_kw = injected.power_kw ?? power_kw;
      voltage_v = injected.voltage_v ?? voltage_v;
      load_kw = injected.load_kw ?? 0;

      // Physical limits
      power_kw = Math.min(power_kw, capacity_kw);
      if (finalStatus !== "ON") power_kw = 0;
      if (power_kw < 0) power_kw = 0;

      const energy_kwh = Number((power_kw * INTERVAL_HOURS).toFixed(3));

      const telemetry = {
        plant_id: inv.plant_id,
        inverter_id: inv._id,
        status: finalStatus,
        power_kw,
        voltage_v,
        load_kw,
        capacity_kw,
        timestamp
      };

      // Store generation log safely
      try {
        await GenerationLog.create({
          plant_id: inv.plant_id,
          inverter_id: inv._id,
          timestamp,
          power_kw,
          energy_kwh,
          voltage_v,
          status:
            finalStatus !== "ON"
              ? "OFFLINE"
              : power_kw === 0
              ? "IDLE"
              : "GENERATING"
        });
      } catch (err) {
        logger.error("Error saving GenerationLog:", err);
      }

      // Process alerts safely
      try {
        await processTelemetry(telemetry);
      } catch (err) {
        logger.error("Error processing telemetry:", err, { telemetry });
      }
    }
  }

  logger.info("Realtime generation + SCADA alert engine processed", {
    timestamp,
    simulationMode: process.env.SIMULATION_MODE || "PROD"
  });
};