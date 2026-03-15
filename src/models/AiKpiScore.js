// models/AiKpiScore.js
import mongoose from "mongoose";

const AiKpiScoreSchema = new mongoose.Schema(
  {
    plant_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plant",
      required: true,
      index: true,
    },

    date: {
      type: Date,
      required: true,
    },

    energy_efficiency_score: {
      type: Number,
      min: 0,
      max: 100,
    },

    reliability_score: {
      type: Number,
      min: 0,
      max: 100,
    },

    anomaly_score: {
      type: Number,
      min: 0,
      max: 100,
    },

    grid_dependency_risk_score: {
      type: Number,
      min: 0,
      max: 100,
    },

    overall_intelligence_score: {
      type: Number,
      min: 0,
      max: 100,
    },

    ai_model_version: {
      type: String,
      default: "AI_V1",
    },

    generated_at: {
      type: Date,
      default: Date.now,
    },

    /* 🔋 Battery Intelligence Scores */
    battery_efficiency_score: {
      type: Number,
      min: 0,
      max: 100,
    },
    arbitrage_optimization_score: {
      type: Number,
      min: 0,
      max: 100,
    },
    peak_shaving_score: {
      type: Number,
      min: 0,
      max: 100,
    },
    battery_health_score: {
      type: Number,
      min: 0,
      max: 100,
    },
  },
  { timestamps: true }
);

AiKpiScoreSchema.index({ plant_id: 1, date: 1 }, { unique: true });

export default mongoose.model("AiKpiScore", AiKpiScoreSchema);