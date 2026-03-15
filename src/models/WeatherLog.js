// models/WeatherLog.js
import mongoose from "mongoose";

const { Schema, model, Types } = mongoose;

const weatherLogSchema = new Schema({
  _id: {
    type: String, // use UUID string
    default: () => new Types.ObjectId().toString(), // you can replace with UUID library if needed
  },
  plant_id: {
    type: Types.ObjectId, // reference to Plant
    ref: "Plant",
    required: true,
  },
  timestamp: {
    type: Date,
    required: true,
  },
  irradiance_wm2: {
    type: Number,
    default: 0,
  },
  temperature_c: {
    type: Number,
    default: 0,
  },
  wind_speed_ms: {
    type: Number,
    default: 0,
  },
});

// Optional: add index on plant_id + timestamp for faster queries
weatherLogSchema.index({ plant_id: 1, timestamp: 1 });

export default model("WeatherLog", weatherLogSchema);