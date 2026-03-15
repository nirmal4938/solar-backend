import { BatteryRepository } from "../repositories/battery.repository.js";
import { BatteryLogRepository } from "../repositories/batteryLog.repository.js";
import { BillingRepository } from "../repositories/billing.repository.js";
import aiRepo from "../repositories/ai.repository.js";
import { alertRepo } from "../repositories/alertRepo.js";
import { plantRepository } from "../repositories/plant.repository.js";

const buildBatteryIntelligence = async ({ plantId, userId }) => {
  // 1️⃣ Load Plants
  let plants = [];

  if (plantId) {
    const plant = await plantRepository.findById(plantId);
    if (!plant) {
      throw new Error("Plant not found");
    }
    plants = [plant];
  } else {
    plants = await plantRepository.findAll(); // You must implement this
  }

  const globalBatteryResponses = [];

  // 2️⃣ Loop Through Plants
  for (const plant of plants) {
    const batteries = await BatteryRepository.findByPlant(plant._id);

    for (const battery of batteries) {
      const realtime =
        await BatteryLogRepository.getLatestLog(battery._id);

      const trend =
        await BatteryLogRepository.get24HTrend(battery._id);

      const todayPerformance =
        await BatteryLogRepository.getTodayPerformance(battery._id);

      const financial =
        await BillingRepository.getBatteryFinancialImpact(plant._id);

      const aiScores =
        await aiRepo.getBatteryAIScores(plant._id);

      const alerts =
        await alertRepo.getActiveAlertsByBattery(
          plant._id,
          battery._id
        );

      globalBatteryResponses.push({
        tenant: {
          plant_id: plant._id,
          plant_name: plant.name,
          plant_type: plant.plant_type,
          organization_id: plant.organization_id
        },

        identity: {
          battery_id: battery._id,
          name: battery.name,
          commissioning_date: battery.commissioning_date
        },

        specifications: {
          capacity_kwh: battery.capacity_kwh,
          usable_capacity_kwh: battery.usable_capacity_kwh,
          max_charge_kw: battery.max_charge_kw,
          max_discharge_kw: battery.max_discharge_kw,
          round_trip_efficiency_pct:
            battery.round_trip_efficiency_pct,
          depth_of_discharge_pct:
            battery.depth_of_discharge_pct
        },

        realtime,
        today_performance: todayPerformance,
        financial_impact: financial,
        ai_scores: aiScores,
        trend,
        alerts
      });
    }
  }

  // 3️⃣ Global Summary
  const summary = {
    plant_count: plants.length,
    battery_count: globalBatteryResponses.length,
    active_alerts: globalBatteryResponses.reduce(
      (acc, b) => acc + (b.alerts?.length || 0),
      0
    ),
    total_capacity_kwh: globalBatteryResponses.reduce(
      (sum, b) => sum + (b.specifications.capacity_kwh || 0),
      0
    )
  };

  return {
    api_version: "v1",
    generated_at: new Date().toISOString(),

    scope: plantId ? "single_plant" : "all_plants",

    summary,
    batteries: globalBatteryResponses,

    meta: {
      calculation_engine_version: "BATTERY_ENGINE_V1.5",
      data_completeness_pct: 99.2,
      last_log_timestamp:
        globalBatteryResponses[0]?.realtime?.timestamp || null
    }
  };
};

export default {
  buildBatteryIntelligence
};