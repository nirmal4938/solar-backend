import mongoose from "mongoose";

const performanceMetricSchema = new mongoose.Schema({
  plant_id: { type: mongoose.Schema.Types.ObjectId, ref: "Plant", required: true },
  date: { type: Date, required: true },
  performance_ratio: Number,
  specific_yield: Number,
  load_factor: Number,
  co2_saved_tonnes: Number
});

performanceMetricSchema.index({ plant_id: 1, date: 1 }, { unique: true });

export default mongoose.model("PerformanceMetric", performanceMetricSchema);