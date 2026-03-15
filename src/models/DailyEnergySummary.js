import mongoose from "mongoose";

const dailyEnergySummarySchema = new mongoose.Schema({
  plant_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Plant",
    required: true
  },

  date: { type: Date, required: true },

  total_generation_kwh: Number,
  peak_generation_kw: Number,
  total_consumption_kwh: Number,
  peak_load_kw: Number,
  total_import_kwh: Number,
  total_export_kwh: Number,
  self_consumption_pct: Number,
  grid_dependency_pct: Number,
  net_energy_balance_kwh: Number,
  availability_pct: Number,

  /* 🔋 Battery Metrics */
  battery_charge_kwh: Number,
  battery_discharge_kwh: Number,
  battery_round_trip_loss_kwh: Number,

  peak_battery_discharge_kw: Number,
  battery_utilization_pct: Number,

  solar_to_battery_kwh: Number,
  battery_to_load_kwh: Number,
  battery_to_grid_kwh: Number,

  adjusted_self_consumption_pct: Number,
  demand_charge_reduction_kw: Number
});

dailyEnergySummarySchema.index(
  { plant_id: 1, date: 1 },
  { unique: true }
);

export default mongoose.model(
  "DailyEnergySummary",
  dailyEnergySummarySchema
);