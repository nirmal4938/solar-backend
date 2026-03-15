import mongoose from "mongoose";

const { Schema } = mongoose;

const environmentalEquivalencySchema = new Schema(
  {
    factor_type: {
      type: String,
      enum: ["TREE_ABSORPTION", "DIESEL_OFFSET", "COAL_OFFSET"],
      required: true,
    },

    value_per_unit: {
      type: Schema.Types.Decimal128,
      required: true,
    },

    unit: {
      type: String,
      enum: ["kg_per_year", "kg_per_liter", "kg_per_kg"],
      required: true,
    },

    source_reference: { type: String },

    valid_from: { type: Date },
    valid_to: { type: Date },
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);

environmentalEquivalencySchema.index(
  { factor_type: 1, valid_from: -1 }
);

export default mongoose.model(
  "EnvironmentalEquivalencyFactor",
  environmentalEquivalencySchema
);