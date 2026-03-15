import mongoose from "mongoose";

const { Schema } = mongoose;

const esgReportSchema = new Schema(
  {
    organization_id: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    report_year: { type: Number, required: true },

    reporting_standard: {
      type: String,
      enum: ["GRI", "BRSR", "TCFD", "SEBI", "CUSTOM"],
      required: true,
    },

    total_generation_kwh: Schema.Types.Decimal128,
    total_avoided_emissions_tonnes: Schema.Types.Decimal128,
    average_carbon_intensity: Schema.Types.Decimal128,

    total_carbon_revenue: Schema.Types.Decimal128,
    total_energy_savings_currency: Schema.Types.Decimal128,

    report_status: {
      type: String,
      enum: ["DRAFT", "FINALIZED", "AUDITED"],
      default: "DRAFT",
    },

    generated_at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

// One ESG report per org per year
esgReportSchema.index(
  { organization_id: 1, report_year: 1 },
  { unique: true }
);

export default mongoose.model("EsgReport", esgReportSchema);