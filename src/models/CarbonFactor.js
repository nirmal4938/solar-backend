import mongoose from "mongoose";

const { Schema } = mongoose;

const carbonFactorSchema = new Schema(
  {
    country: { type: String, trim: true },
    state: { type: String, trim: true },
    region: { type: String, trim: true },

    grid_emission_factor_location_kg_per_kwh: {
      type: Schema.Types.Decimal128,
      required: true,
    },

    grid_emission_factor_market_kg_per_kwh: {
      type: Schema.Types.Decimal128,
    },

    source_reference: {
      type: String,
      enum: ["CEA", "IEA", "DEFRA", "EPA", "CUSTOM"],
      default: "CUSTOM",
    },

    methodology_version: { type: String },
    data_source_url: { type: String },

    valid_from: { type: Date, required: true },
    valid_to: { type: Date },
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);

// Efficient factor lookup by region & date
carbonFactorSchema.index(
  { country: 1, state: 1, region: 1, valid_from: -1 }
);

export default mongoose.model("CarbonFactor", carbonFactorSchema);