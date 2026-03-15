// jobs/forecastDeviation.job.js

import DailyForecast from "../models/DailyForecast.js";
import DailyEnergySummary from "../models/DailyEnergySummary.js";
import ForecastDeviation from "../models/ForecastDeviation.js";

export async function runForecastDeviation(date) {
  const targetDate = new Date(date);

  const forecasts = await DailyForecast.find({ date: targetDate });

  for (const forecast of forecasts) {
    const summary = await DailyEnergySummary.findOne({
      plant_id: forecast.plant_id,
      date: targetDate
    });

    if (!summary) continue;

    const deviation =
      summary.total_generation_kwh -
      forecast.expected_generation_kwh;

    const deviationPct =
      forecast.expected_generation_kwh > 0
        ? (deviation /
            forecast.expected_generation_kwh) *
          100
        : 0;

    await ForecastDeviation.findOneAndUpdate(
      { plant_id: forecast.plant_id, date: targetDate },
      {
        plant_id: forecast.plant_id,
        date: targetDate,
        expected_generation_kwh:
          forecast.expected_generation_kwh,
        actual_generation_kwh:
          summary.total_generation_kwh,
        deviation_kwh: deviation,
        deviation_pct: deviationPct,
        deviation_category:
          deviationPct < -10
            ? "UNDERPERFORM"
            : deviationPct > 10
            ? "OVERPERFORM"
            : "NORMAL",
        root_cause_tag: "UNKNOWN"
      },
      { upsert: true }
    );
  }

  console.log("📉 Forecast deviation calculated");
}