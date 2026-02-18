import { dailySummaryService } from "../services/dailySummaryService.js";
import Plant from "../models/Plant.js";
import { logger } from "../utils/logger.js";

export const dailySummaryJob = async (date) => {
  // If no date provided, use today (fallback)
  const targetDate = date || new Date().toISOString().slice(0, 10);

  const plants = await Plant.find();

  for (const plant of plants) {
    await dailySummaryService.generateForDay(plant._id, targetDate);
  }

  logger.info("Daily summaries generated", { date: targetDate });
};