import express from "express";
import cors from "cors";
import morgan from "morgan";
import routes from "./routes/index.js";
import { logger } from "./utils/logger.js";

const app = express();

// Core Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Health Check
app.get("/health", (req, res) => {
  res.json({ status: "OK", service: "Solar SCADA-lite API" });
});

// API Routes
app.use("/api", routes);

// Global Error Handler
app.use((err, req, res, next) => {
  logger.error("Unhandled Error", { message: err.message });
  res.status(500).json({ error: "Internal Server Error" });
});

export default app;