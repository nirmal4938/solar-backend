// /crons/runForecastSeeding.js
import Plant from "../models/Plant.js";
import { seedForecastForPlant } from "../services/forecast.service.js";

/**
 * Run forecast seeding for all plants
 * @param {Date} date - Date for which forecast is generated. Defaults to today.
 */
export async function runForecastSeeding(date = new Date()) {
  // Normalize date (set time 00:00:00)
  const forecastDate = new Date(date);
  forecastDate.setHours(0, 0, 0, 0);

  const plants = await Plant.find({  }).lean();

  for (const plant of plants) {
    try {
      await seedForecastForPlant(plant, forecastDate);
    } catch (err) {
      console.error(`❌ Failed to seed forecast for plant ${plant.name}`, err);
    }
  }

  console.log(`✅ Forecast seeding completed for ${forecastDate.toDateString()}`);
}