import cron from "node-cron";
import Generation from "../src/models/Generation.js";
import DailySummary from "../src/models/DailySummary.js";

const runDailySummaryJob = () => {

  // Runs every day at 23:59
  cron.schedule("59 23 * * *", async () => {
    console.log("Running Daily Summary Job...");

    const today = new Date().toISOString().split("T")[0];

    const summary = await Generation.aggregate([
      {
        $match: {
          timestamp: {
            $gte: new Date(`${today}T00:00:00Z`),
            $lte: new Date(`${today}T23:59:59Z`)
          }
        }
      },
      {
        $group: {
          _id: "$plant_id",
          total_energy_kwh: { $sum: "$energy_kwh" },
          max_power_kw: { $max: "$power_kw" },
          avg_voltage_v: { $avg: "$voltage_v" }
        }
      }
    ]);

    for (const item of summary) {
      await DailySummary.create({
        plant_id: item._id,
        date: today,
        total_energy_kwh: item.total_energy_kwh,
        max_power_kw: item.max_power_kw,
        avg_voltage_v: item.avg_voltage_v
      });
    }

    console.log("Daily Summary Completed");
  });
};

export default runDailySummaryJob;