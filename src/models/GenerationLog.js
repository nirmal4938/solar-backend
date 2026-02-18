// src/models/GenerationLog.js
import mongoose from "mongoose";

const generationLogSchema = new mongoose.Schema({
  plant_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Plant",
    required: true
  },
  inverter_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Inverter",
    required: true
  },
  timestamp: {
    type: Date,
    required: true,
    index: true
  },

  // Core electrical signals
  power_kw: { type: Number, default: 0 },
  energy_kwh: { type: Number, default: 0 },

  voltage_v: Number,
  current_a: Number,
  frequency_hz: Number,

  status: {
    type: String,
    default: "NORMAL"
  }
});

generationLogSchema.index({ plant_id: 1, timestamp: 1 });

export default mongoose.models.GenerationLog ||
  mongoose.model("GenerationLog", generationLogSchema);