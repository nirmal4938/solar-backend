import Plant from "../models/Plant.js";
import { aggregateDailyForPlant } from "../services/aggregation.service.js";

export async function runDailyAggregation(date) {
  const start = new Date(date.setHours(0, 0, 0, 0));
  const end = new Date(date.setHours(23, 59, 59, 999));

  const plants = await Plant.find();

  for (const plant of plants) {
    await aggregateDailyForPlant(plant, start, end);
  }
}