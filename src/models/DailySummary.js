// src/models/DailySummary.js
import mongoose from "mongoose";

const dailySummarySchema = new mongoose.Schema({
  plant_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Plant",
    required: true
  },
  date: { type: Date, required: true },

  total_energy_kwh: Number,
  peak_power_kw: Number,
  avg_power_kw: Number,
  availability_pct: Number
});

dailySummarySchema.index({ plant_id: 1, date: 1 }, { unique: true });

export default mongoose.models.DailySummary ||
  mongoose.model("DailySummary", dailySummarySchema);