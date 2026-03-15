import mongoose from "mongoose";

const consumptionLogSchema = new mongoose.Schema({
  plant_id: { type: mongoose.Schema.Types.ObjectId, ref: "Plant", required: true },
  timestamp: { type: Date, required: true },
  load_kw: Number,
  energy_kwh: Number,
  voltage_v: Number,
  current_a: Number,
  power_factor: Number
});

consumptionLogSchema.index({ plant_id: 1, timestamp: 1 });

export default mongoose.model("ConsumptionLog", consumptionLogSchema);