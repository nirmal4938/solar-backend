import mongoose from "mongoose";

const batterySchema = new mongoose.Schema(
  {
    plant_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plant",
      required: true,
      index: true
    },

    name: {
      type: String,
      trim: true
    },

    capacity_kwh: {
      type: Number,
      required: true,
      min: 0
    },

    usable_capacity_kwh: {
      type: Number,
      min: 0
    },

    max_charge_kw: {
      type: Number,
      min: 0
    },

    max_discharge_kw: {
      type: Number,
      min: 0
    },

    round_trip_efficiency_pct: {
      type: Number,
      min: 0,
      max: 100
    },

    depth_of_discharge_pct: {
      type: Number,
      min: 0,
      max: 100
    },

    soc_percent: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    health_pct: {
      type: Number,
      min: 0,
      max: 100,
      default: 100
    },

    status: {
      type: String,
      enum: ["IDLE", "CHARGING", "DISCHARGING", "FAULT", "OFFLINE"],
      default: "IDLE"
    },

    commissioning_date: Date
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false }
  }
);

export default mongoose.model("Battery", batterySchema);