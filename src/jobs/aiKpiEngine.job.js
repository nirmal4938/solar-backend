import DailyEnergySummary from "../models/DailyEnergySummary.js";
import { computeAiScore } from "../services/aiKpi.service.js";

export async function runAiKpiEngine(date) {
  const summaries =
    await DailyEnergySummary.find({ date });

  for (const summary of summaries) {
    await computeAiScore(summary.plant_id, date);
  }
}