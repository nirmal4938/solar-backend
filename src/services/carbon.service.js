import CarbonFactor from "../models/CarbonFactor.js";
import CarbonImpactSummary from "../models/CarbonImpactSummary.js";

export async function calculateCarbon(summary, date) {
  const factor = await CarbonFactor.findOne().sort({
    effective_from: -1
  });

  const co2Saved =
    summary.total_generation_kwh *
    factor.grid_emission_factor_kg_per_kwh;

  await CarbonImpactSummary.findOneAndUpdate(
    { plant_id: summary.plant_id, date },
    {
      plant_id: summary.plant_id,
      date,
      solar_generation_kwh:
        summary.total_generation_kwh,
      co2_saved_kg: co2Saved,
      equivalent_trees_planted:
        co2Saved / 21,
      diesel_offset_liters:
        summary.total_generation_kwh * 0.28
    },
    { upsert: true }
  );
}