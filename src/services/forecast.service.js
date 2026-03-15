// /services/forecast.service.js
import axios from "axios";
import DailyForecast from "../models/DailyForecast.js";

/**
 * Seed forecast for a single plant
 * @param {Object} plant - Plant object from DB
 * @param {Date} date - Forecast date
 */
export async function seedForecastForPlant(plant, date) {
  // 1️⃣ Call weather API
  const response = await axios.get("https://api.open-meteo.com/v1/forecast", {
    params: {
      latitude: plant.latitude,
      longitude: plant.longitude,
      hourly: "shortwave_radiation",
      forecast_days: 1,
      timezone: "auto"
    }
  });

  const hourlyRadiation = response.data.hourly?.shortwave_radiation || [];

  // 2️⃣ Convert hourly W/m² to daily kWh
  // Assume each hour contributes 1/1000 kWh/m² per W/m²
  const dailyIrradiance = hourlyRadiation.reduce((sum, val) => sum + val, 0) / 1000;

  // 3️⃣ Compute expected generation based on plant capacity
  const expectedGenerationKwh = parseFloat((plant.capacity_kw * dailyIrradiance).toFixed(2));

  const expectedPeakKw = plant.capacity_kw; // Max instantaneous capacity

  // 4️⃣ Upsert into daily_forecast table
  await DailyForecast.findOneAndUpdate(
    { plant_id: plant._id, date },
    {
      plant_id: plant._id,
      date,
      expected_generation_kwh: expectedGenerationKwh,
      expected_peak_kw: expectedPeakKw,
      forecast_model: "PHYSICS_IRRADIANCE",
      confidence_pct: 85
    },
    { upsert: true, new: true }
  );

  console.log(`🌞 Forecast seeded for ${plant.name} on ${date.toDateString()}`);
}