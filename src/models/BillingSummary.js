import mongoose from "mongoose";

const billingSummarySchema = new mongoose.Schema({
  plant_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Plant",
    required: true
  },

  billing_month: Date,

  total_import_kwh: Number,
  total_export_kwh: Number,

  import_cost: Number,
  export_credit: Number,
  net_bill_amount: Number,

  /* 🔋 Battery Financial Impact */
  battery_arbitrage_savings: Number,
  demand_charge_savings: Number,
  battery_degradation_cost: Number,

  adjusted_import_cost: Number,
  adjusted_net_bill_amount: Number
});

billingSummarySchema.index({ plant_id: 1, billing_month: 1 });

export default mongoose.model("BillingSummary", billingSummarySchema);