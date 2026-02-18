import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

import generateRoute from "./src/routes/generate.js";
import dataRoute from "./src/routes/data.js";

import runDailySummaryJob from "./utils/dailySummaryJob.js";
import startRealtimeGeneration from "./utils/realtimeGeneratorJob.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connect
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("✅ MongoDB connected");

    // Start background jobs ONLY after DB is ready
    runDailySummaryJob();
    startRealtimeGeneration();
  })
  .catch(err => console.error(err));

// Routes
app.use("/api", generateRoute);
app.use("/api", dataRoute);

app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});