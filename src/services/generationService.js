import Inverter from "../models/Inverter.js";
import { generateSolarPower } from "../simulators/solarGenerator.js";
import { processTelemetry } from "../alert-engine/engine.js";
import { generationRepo } from "../repositories/generationRepo.js";

const INTERVAL_MINUTES = 15;
const INTERVAL_HOURS = 0.25;

export const generationService = {
  async logGeneration(data) {
    return generationRepo.insert(data);
  },

  async getDayLogs(plantId, date) {
    const start = new Date(`${date}T00:00:00`);
    const end = new Date(`${date}T23:59:59`);

    return generationRepo.findByPlantAndDate(
      plantId,
      start,
      end
    );
  },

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

    await generationRepo.insertMany(logsToInsert);

    return {
      totalLogs: logsToInsert.length,
      inverters: inverters.length
    };
  }
};