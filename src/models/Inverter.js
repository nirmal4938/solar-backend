// src/models/Inverter.js
import mongoose from "mongoose";

const inverterSchema = new mongoose.Schema(
  {
    plant_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plant",
      required: true
    },
    name: String,
    capacity_kw: Number,
    status: {
      type: String,
      enum: ["ON", "OFF", "FAULT"],
      default: "ON"
    }
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);


export default mongoose.models.Inverter ||
  mongoose.model("Inverter", inverterSchema);