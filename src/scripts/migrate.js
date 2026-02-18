import dotenv from "dotenv";
import connectDB from "../config/db.js";
import { logger } from "../utils/logger.js";

dotenv.config();

const migrate = async () => {
  await connectDB();

  // Example:
  // await SomeModel.updateMany({}, { $set: { newField: null } });

  logger.info("Migration completed");
  process.exit();
};

migrate();