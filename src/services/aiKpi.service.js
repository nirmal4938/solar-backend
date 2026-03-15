import AiKpiScore from "../models/AiKpiScore.js";
import ForecastDeviation from "../models/ForecastDeviation.js";
import PerformanceMetrics from "../models/PerformanceMetrics.js";

export async function computeAiScore(plantId, date) {
  const metrics = await PerformanceMetrics.findOne({
    plant_id: plantId,
    date
  });

  const deviation = await ForecastDeviation.findOne({
    plant_id: plantId,
    date
  });

  const anomaly =
    Math.abs(deviation?.deviation_pct || 0);

  const reliability = 100 - anomaly;

  const overall =
    (metrics.performance_ratio +
      reliability +
      (100 - anomaly)) /
    3;

  await AiKpiScore.findOneAndUpdate(
    { plant_id: plantId, date },
    {
      plant_id: plantId,
      date,
      energy_efficiency_score:
        metrics.performance_ratio,
      reliability_score: reliability,
      anomaly_score: anomaly,
      grid_dependency_risk_score:
        metrics.load_factor,
      overall_intelligence_score: overall,
      ai_model_version: "AI_V2_REALTIME"
    },
    { upsert: true }
  );
}