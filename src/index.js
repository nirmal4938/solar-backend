import dotenv from "dotenv";
import cron from "node-cron";
import app from "./app.js";
import {connectDB} from "./config/db.js";

import { realtimeGeneratorJob } from "./jobs/realtimeGenerator.job.js";
import { dailySummaryJob } from "./jobs/dailySummary.job.js";
import { alertMonitorJob } from "./jobs/alertMonitor.job.js";
import { logger } from "./utils/logger.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
  });

  // 🔄 Every 15 minutes
  cron.schedule("*/15 * * * *", async () => {
    await realtimeGeneratorJob();
    await alertMonitorJob();
  });

  // 🌙 Midnight daily
cron.schedule("32 2 * * *", async () => {
  try {
    // Compute yesterday's date
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const year = yesterday.getFullYear();
    const month = String(yesterday.getMonth() + 1).padStart(2, "0");
    const day = String(yesterday.getDate()).padStart(2, "0");

    const dateStr = `${year}-${month}-${day}`;

    console.log(`[${new Date().toISOString()}] Running daily summary for ${dateStr}`);
    
    await dailySummaryJob(dateStr);
  } catch (err) {
    console.error("Error running daily summary job:", err);
  }
});

  logger.info("Cron jobs initialized");
};

startServer();