import mongoose from "mongoose";

const batteryLogSchema = new mongoose.Schema(
  {
    battery_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Battery",
      required: true,
      index: true
    },

    plant_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plant",
      required: true,
      index: true
    },

    timestamp: {
      type: Date,
      required: true,
      index: true
    },

    charge_kw: { type: Number, min: 0 },
    discharge_kw: { type: Number, min: 0 },

    charge_kwh: { type: Number, min: 0 },
    discharge_kwh: { type: Number, min: 0 },

    soc_percent: {
      type: Number,
      min: 0,
      max: 100
    },

    battery_temperature_c: Number,

    cycle_count: {
      type: Number,
      min: 0
    },

    status: {
      type: String,
      enum: ["IDLE", "CHARGING", "DISCHARGING", "FAULT", "OFFLINE"]
    }
  },
  { timestamps: false }
);

// Compound indexes
batteryLogSchema.index({ battery_id: 1, timestamp: 1 });
batteryLogSchema.index({ plant_id: 1, timestamp: 1 });

export default mongoose.model("BatteryLog", batteryLogSchema);