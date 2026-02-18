import Generation from "../src/models/Generation.js";
import { solarPowerByTime } from "./solarGenerator.js";

// Night window (India-friendly defaults)
const SUNRISE_HOUR = 5.5;   // 5:30 AM
const SUNSET_HOUR  = 18.5; // 6:30 PM

export default function startRealtimeGeneration() {
  console.log("☀️ Realtime solar generation job started");

  const generate = async () => {
    try {
      const now = new Date();
      const hour = now.getHours() + now.getMinutes() / 60;

      let power = solarPowerByTime(hour);

      // 🌙 Explicit night handling
      if (hour < SUNRISE_HOUR || hour > SUNSET_HOUR) {
        power = 0;
      }

      const energy = power * 0.25; // 15-min interval → kWh

      const voltage =
        power > 0 ? 395 + Math.random() * 10 : 0;

      const current =
        power > 0
          ? Number(((power * 1000) / (1.732 * 400)).toFixed(2))
          : 0;

      const frequency =
        power > 0 ? 49.8 + Math.random() * 0.3 : 0;

      await Generation.create({
        timestamp: now,
        plant_id: "ABC50KW001",
        inverter_id: "INV-01",
        power_kw: Number(power.toFixed(2)),
        energy_kwh: Number(energy.toFixed(2)),
        voltage_v: Number(voltage.toFixed(1)),
        current_a: current,
        frequency_hz: Number(frequency.toFixed(2)),
        status: power > 0 ? "ON" : "OFF"
      });

      console.log(
        `☀️ ${power > 0 ? "Day" : "Night"} log inserted | Power: ${power.toFixed(2)} kW`
      );
    } catch (err) {
      console.error("❌ Realtime generator error:", err.message);
    }
  };

  generate(); // 👈 immediate first insert
  setInterval(generate, 1 * 60 * 1000); // every 15 minutes
}