import mongoose from "mongoose";

const generationLogSchema = new mongoose.Schema({
  plant_id: { type: mongoose.Schema.Types.ObjectId, ref: "Plant", required: true },
  inverter_id: { type: mongoose.Schema.Types.ObjectId, ref: "Inverter", required: true },
  timestamp: { type: Date, required: true },
  power_kw: Number,
  energy_kwh: Number,
  voltage_v: Number,
  current_a: Number,
  frequency_hz: Number,
  temperature_c: Number,
  status: String
});

generationLogSchema.index({ plant_id: 1, timestamp: 1 });

export default mongoose.model("GenerationLog", generationLogSchema);