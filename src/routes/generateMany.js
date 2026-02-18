import express from "express";
import Generation from "../models/Generation.js";
import { solarPowerByTime } from "../utils/solarGenerator.js";

const router = express.Router();

router.post("/generate", async (req, res) => {
  const now = new Date();
  const hour = now.getHours() + now.getMinutes() / 60;

  const power = solarPowerByTime(hour);
  const energy = power * 0.25;

  const doc = await Generation.create({
    timestamp: now,
    plant_id: "ABC50KW001",
    inverter_id: "INV-01",
    power_kw: Number(power.toFixed(2)),
    energy_kwh: Number(energy.toFixed(2)),
    voltage_v: 395 + Math.random() * 10,
    current_a: Number(((power * 1000) / (1.732 * 400)).toFixed(2)),
    frequency_hz: 49.8 + Math.random() * 0.3,
    status: power > 0 ? "ON" : "OFF"
  });

  res.json({ success: true, inserted: doc });
});


export default router;