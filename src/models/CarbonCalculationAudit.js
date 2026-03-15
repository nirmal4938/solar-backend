import mongoose from "mongoose";

const { Schema } = mongoose;

const carbonCalculationAuditSchema = new Schema(
  {
    plant_id: {
      type: Schema.Types.ObjectId,
      ref: "Plant",
      required: true,
    },

    date: { type: Date, required: true },

    input_generation_kwh: Schema.Types.Decimal128,
    input_import_kwh: Schema.Types.Decimal128,
    input_export_kwh: Schema.Types.Decimal128,

    emission_factor_applied: Schema.Types.Decimal128,
    credit_price_applied: Schema.Types.Decimal128,

    calculation_hash: { type: String },
    calculation_engine_version: { type: String },
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);

carbonCalculationAuditSchema.index(
  { plant_id: 1, date: 1 }
);

export default mongoose.model(
  "CarbonCalculationAudit",
  carbonCalculationAuditSchema
);