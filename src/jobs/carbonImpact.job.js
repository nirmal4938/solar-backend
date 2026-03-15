import DailyEnergySummary from "../models/DailyEnergySummary.js";
import { calculateCarbon } from "../services/carbon.service.js";

export async function runCarbonImpact(date) {
  const summaries =
    await DailyEnergySummary.find({ date });

  for (const summary of summaries) {
    await calculateCarbon(summary, date);
  }
}