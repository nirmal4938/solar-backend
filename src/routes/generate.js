import express from "express";
import Generation from "../src/models/Generation.js";
import { solarPowerByTime } from "../utils/solarGenerator.js";

const router = express.Router();

const SUNRISE_HOUR = 5.5;
const SUNSET_HOUR = 18.5;

// POST /api/generate
// Body:
// {
//   "date": "2026-02-17",
//   "plant_id": "ABC50KW001"
// }

router.post("/generate", async (req, res) => {
  try {
    const { date, plant_id = "ABC50KW001" } = req.body;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "date is required (YYYY-MM-DD)"
      });
    }

    const selectedDate = new Date(date);
    selectedDate.setHours(0, 0, 0, 0);

    const docs = [];

    // 96 points = 24 hrs * 4 (15-min interval)
    for (let i = 0; i < 96; i++) {
      const timestamp = new Date(selectedDate.getTime() + i * 15 * 60 * 1000);

      const hour = timestamp.getHours() + timestamp.getMinutes() / 60;

      let power = solarPowerByTime(hour);

      // 🌙 Night handling
      if (hour < SUNRISE_HOUR || hour > SUNSET_HOUR) {
        power = 0;
      }

      const energy = power * 0.25;

      docs.push({
        timestamp,
        plant_id,
        inverter_id: "INV-01",
        power_kw: Number(power.toFixed(2)),
        energy_kwh: Number(energy.toFixed(2)),
        voltage_v: power > 0 ? 395 + Math.random() * 10 : 0,
        current_a:
          power > 0
            ? Number(((power * 1000) / (1.732 * 400)).toFixed(2))
            : 0,
        frequency_hz: power > 0 ? 50 : 0,
        status: power > 0 ? "ON" : "OFF"
      });
    }

    // Optional: delete existing data for that date before inserting
    const nextDay = new Date(selectedDate);
    nextDay.setDate(nextDay.getDate() + 1);

    await Generation.deleteMany({
      plant_id,
      timestamp: {
        $gte: selectedDate,
        $lt: nextDay
      }
    });

    await Generation.insertMany(docs);

    res.json({
      success: true,
      message: "Full day data generated",
      totalPointsInserted: docs.length
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Generation failed"
    });
  }
});

export default router;