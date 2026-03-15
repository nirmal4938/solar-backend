import mongoose from "mongoose";

const { Schema } = mongoose;

const carbonImpactSummarySchema = new Schema(
  {
    plant_id: {
      type: Schema.Types.ObjectId,
      ref: "Plant",
      required: true,
    },

    date: { type: Date, required: true },

    solar_generation_kwh: Schema.Types.Decimal128,

    grid_emission_factor_used: Schema.Types.Decimal128,

    emission_factor_type: {
      type: String,
      enum: ["LOCATION", "MARKET"],
    },

    avoided_emissions_kg: Schema.Types.Decimal128,
    avoided_emissions_tonnes: Schema.Types.Decimal128,

    net_emissions_kg: Schema.Types.Decimal128,
    carbon_intensity_kg_per_kwh: Schema.Types.Decimal128,

    carbon_credit_price_used: Schema.Types.Decimal128,
    carbon_credit_revenue: Schema.Types.Decimal128,

    trees_equivalent: Schema.Types.Decimal128,
    diesel_offset_liters: Schema.Types.Decimal128,

    methodology_reference: String,
    calculation_version: String,
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);

// Unique daily carbon record per plant
carbonImpactSummarySchema.index(
  { plant_id: 1, date: 1 },
  { unique: true }
);

export default mongoose.model(
  "CarbonImpactSummary",
  carbonImpactSummarySchema
);