import mongoose from "mongoose";

const { Schema } = mongoose;

const carbonCreditMarketSchema = new Schema(
  {
    market_name: {
      type: String,
      enum: ["VERRA", "GOLD_STANDARD", "IEX", "EU_ETS", "CUSTOM"],
      required: true,
    },

    credit_type: { type: String },

    price_per_tonne: {
      type: Schema.Types.Decimal128,
      required: true,
    },

    currency: {
      type: String,
      required: true,
      uppercase: true,
    },

    valid_from: { type: Date, required: true },
    valid_to: { type: Date },

    source_reference: { type: String },
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);

// Fast lookup for latest market price
carbonCreditMarketSchema.index(
  { market_name: 1, valid_from: -1 }
);

export default mongoose.model(
  "CarbonCreditMarket",
  carbonCreditMarketSchema
);