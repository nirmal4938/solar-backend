// src/jobs/index.js

import { realtimeGeneratorJob } from "./realtimeGenerator.job.js";
import { runDailyAggregation } from "./dailyAggregation.job.js";
import { runForecastSeeding } from "./forecastSeeding.job.js";
import { runForecastDeviation } from "./forecastDeviation.job.js";
import { runCarbonImpact } from "./carbonImpact.job.js";
import { runAiKpiEngine } from "./aiKpiEngine.job.js";

export const runRealtimeIntelligence = async (date) => {
  await realtimeGeneratorJob();
  // await runForecastDeviation(new Date());
};

export const runDailyIntelligence = async (date) => {
  await runForecastSeeding(date);
  // await runDailyAggregation(date);
  // await runCarbonImpact(date);
  // await runAiKpiEngine(date);

  console.log("✅ Daily Intelligence Pipeline Completed");
};