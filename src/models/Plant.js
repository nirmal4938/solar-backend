// src/models/Plant.js
import mongoose from "mongoose";

const plantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    capacity_kw: { type: Number, required: true },
    location: String,
    latitude: Number,
    longitude: Number
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);

export default mongoose.models.Inverter ||
  mongoose.model("Plant", plantSchema);