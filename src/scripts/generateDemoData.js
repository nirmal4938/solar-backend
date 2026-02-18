import dotenv from "dotenv";
import connectDB from "../config/db.js";
import { realtimeGeneratorJob } from "../jobs/realtimeGenerator.job.js";
import { logger } from "../utils/logger.js";

dotenv.config();

const run = async () => {
  await connectDB();
  await realtimeGeneratorJob();
  logger.info("Demo data generated");
  process.exit();
};

run();