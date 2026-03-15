import dotenv from "dotenv";
import cron from "node-cron";
import app from "./app.js";
import { connectDB } from "./config/db.js";

import { realtimeGeneratorJob } from "./jobs/realtimeGenerator.job.js";
import { alertMonitorJob } from "./jobs/alertMonitor.job.js";
import { dailySummaryJob } from "./jobs/dailySummary.job.js";

import { runRealtimeIntelligence, runDailyIntelligence } from "./jobs/index.js";

import { logger } from "./utils/logger.js";
import { runForecastSeeding } from "./jobs/forecastSeeding.job.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    logger.info(`🚀 Server running on port ${PORT}`);
  });

  /* =========================
     REALTIME PIPELINE
     Every 2 Minutes
  ========================== */
  cron.schedule(
    "*/20 * * * *",
    async () => {
      console.log("⏱ Realtime Cron:", new Date().toISOString());

      try {
        // NEW Intelligent Layer
      await runRealtimeIntelligence(new Date());

        console.log("✅ Realtime Cycle Completed");
      } catch (err) {
        console.error("❌ Realtime Cron Error:", err);
      }
    },
    { timezone: "Asia/Kolkata" }
  );

  cron.schedule("30 12 5 3 *", async () => {
  console.log("⏰ Running manual daily forecast seeding job...");
  await runForecastSeeding(new Date("2026-03-05"));
});
  /* =========================
     DAILY PIPELINE – 02:32 AM
  ========================== */
  // cron.schedule(
  //   "32 2 * * *",
  //   async () => {
  //     try {
  //       const yesterday = new Date();
  //       yesterday.setDate(yesterday.getDate() - 1);

  //       const year = yesterday.getFullYear();
  //       const month = String(yesterday.getMonth() + 1).padStart(2, "0");
  //       const day = String(yesterday.getDate()).padStart(2, "0");

  //       const dateStr = `${year}-${month}-${day}`;

  //       console.log(`🌙 Running daily summary for ${dateStr}`);

  //       await dailySummaryJob(dateStr);

  //       // NEW Intelligence Layer
  //       await runDailyIntelligence(yesterday);

  //       console.log("🌟 Daily Intelligence Completed");
  //     } catch (err) {
  //       console.error("❌ Daily Cron Error:", err);
  //     }
  //   },
  //   { timezone: "Asia/Kolkata" }
  // );

  logger.info("🧠 Cron Jobs Initialized");
};

startServer();