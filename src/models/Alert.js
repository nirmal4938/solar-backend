// src/models/Alert.js
import mongoose from "mongoose";

const alertSchema = new mongoose.Schema({
  plant_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Plant",
    required: true
  },
  inverter_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Inverter"
  },
  alert_type: String,
  severity: {
    type: String,
    enum: ["LOW", "MEDIUM", "HIGH"]
  },
  message: String,
  triggered_at: { type: Date, required: true },
  resolved_at: Date
});

export default mongoose.models.Alert ||
  mongoose.model("Alert", alertSchema);