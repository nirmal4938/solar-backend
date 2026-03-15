// models/ForecastDeviation.js
import mongoose from "mongoose";

const ForecastDeviationSchema = new mongoose.Schema(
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

    expected_generation_kwh: {
      type: Number,
      required: true,
    },

    actual_generation_kwh: {
      type: Number,
      required: true,
    },

    deviation_kwh: {
      type: Number,
      required: true,
    },

    deviation_pct: {
      type: Number,
      min: -100,
      max: 100,
    },

    deviation_category: {
      type: String,
      enum: ["NORMAL", "UNDERPERFORM", "OVERPERFORM"],
      default: "NORMAL",
    },

    root_cause_tag: {
      type: String,
      enum: ["WEATHER", "INVERTER", "GRID", "UNKNOWN"],
      default: "UNKNOWN",
    },
  },
  { timestamps: true }
);

ForecastDeviationSchema.index({ plant_id: 1, date: 1 }, { unique: true });

export default mongoose.model("ForecastDeviation", ForecastDeviationSchema);