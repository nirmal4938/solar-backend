// src/index.js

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
  try {
    /* =========================
       CONNECT DATABASE
    ========================== */
    await connectDB();
    logger.info("✅ MongoDB Connected");

    /* =========================
       START SERVER
    ========================== */
    app.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT}`);
      logger.info(`🌍 Environment: ${process.env.NODE_ENV}`);
    });

    /* =========================
       REALTIME PIPELINE
       Every 20 Minutes
    ========================== */

    cron.schedule(
      "*/20 * * * *",
      async () => {
        console.log("⏱ Realtime Cron:", new Date().toISOString());

        try {
          await runRealtimeIntelligence(new Date());

          console.log("✅ Realtime Cycle Completed");
        } catch (err) {
          console.error("❌ Realtime Cron Error:", err);
        }
      },
      { timezone: "Asia/Kolkata" },
    );

    /* =========================
       MANUAL FORECAST SEEDING
    ========================== */

    cron.schedule("30 12 5 3 *", async () => {
      console.log("⏰ Running manual daily forecast seeding job...");
      await runForecastSeeding(new Date("2026-03-05"));
    });

    logger.info("🧠 Cron Jobs Initialized");
  } catch (err) {
    logger.error("❌ Server Startup Failed:", err);
    process.exit(1);
  }
};

startServer();
