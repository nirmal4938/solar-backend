import express from "express";
import cors from "cors";
import morgan from "morgan";
import routes from "./routes/index.js";
import { logger } from "./utils/logger.js";

const app = express();

/* =========================
   CORS CONFIGURATION
========================= */

const allowedOrigins = [
  "http://localhost:5173",
  "https://solar-monitoring-frontend.vercel.app",
];

// allow all vercel preview deployments
const allowedRegex = /\.vercel\.app$/;

app.use(
  cors({
    origin: function (origin, callback) {
      // allow requests like Postman (no origin)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin) || allowedRegex.test(origin)) {
        return callback(null, true);
      }

      return callback(new Error("CORS not allowed for this origin"));
    },
    credentials: true,
  }),
);

/* =========================
   CORE MIDDLEWARES
========================= */

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(morgan("dev"));

/* =========================
   HEALTH CHECK
========================= */

app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    service: "Solar SCADA-lite API",
  });
});

/* =========================
   API ROUTES
========================= */

app.use("/api", routes);

/* =========================
   GLOBAL ERROR HANDLER
========================= */

app.use((err, req, res, next) => {
  logger.error("Unhandled Error", {
    message: err.message,
    stack: err.stack,
  });

  res.status(500).json({
    success: false,
    error: "Internal Server Error",
  });
});

export default app;
