import mongoose from "mongoose";

const maintenanceLogSchema = new mongoose.Schema({
  plant_id: { type: mongoose.Schema.Types.ObjectId, ref: "Plant", required: true },
  inverter_id: { type: mongoose.Schema.Types.ObjectId, ref: "Inverter" },
  issue_description: String,
  action_taken: String,
  cost: Number,
  performed_at: Date,
  created_at: { type: Date, default: Date.now }
});

export default mongoose.model("MaintenanceLog", maintenanceLogSchema);