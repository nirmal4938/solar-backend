import mongoose from "mongoose";
import dotenv from "dotenv";
import Generation from "../models/Generation.js";
import { solarPowerByTime } from "../../utils/solarGenerator.js";

dotenv.config();

await mongoose.connect(process.env.MONGODB_URI);

for (let i = 0; i < 20; i++) {
  const now = new Date(Date.now() - i * 15 * 60 * 1000);
  const hour = now.getHours() + now.getMinutes() / 60;

  const power = solarPowerByTime(hour);
  const energy = power * 0.25;

  await Generation.create({
    timestamp: now,
    plant_id: "ABC50KW001",
    inverter_id: "INV-01",
    power_kw: power,
    energy_kwh: energy,
    voltage_v: 400,
    current_a: (power * 1000) / (1.732 * 400),
    frequency_hz: 50,
    status: power > 0 ? "ON" : "OFF"
  });
}

console.log("✅ Dummy data inserted");
process.exit();