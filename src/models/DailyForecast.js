// models/DailyForecast.js
import mongoose from "mongoose";

const DailyForecastSchema = new mongoose.Schema(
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

    expected_peak_kw: Number,

    forecast_model: {
      type: String,
      enum: ["ML_V1", "WEATHER_BASED", "MANUAL"],
      default: "ML_V1",
    },

    confidence_pct: {
      type: Number,
      min: 0,
      max: 100,
    },
  },
  { timestamps: true }
);

DailyForecastSchema.index({ plant_id: 1, date: 1 }, { unique: true });

export default mongoose.model("DailyForecast", DailyForecastSchema);