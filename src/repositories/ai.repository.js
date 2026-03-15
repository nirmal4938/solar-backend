import AiKpiScore from "../models/AiKpiScore.js";

const getBatteryAIScores = async (plantId) => {
  const ai = await AiKpiScore.findOne({ plant_id: plantId })
    .sort({ date: -1 });

  return {
    battery_efficiency_score:
      ai.battery_efficiency_score,
    arbitrage_optimization_score:
      ai.arbitrage_optimization_score,
    peak_shaving_score:
      ai.peak_shaving_score,
    battery_health_score:
      ai.battery_health_score,
    ai_model_version: ai.ai_model_version
  };
};

export default {
  getBatteryAIScores
};