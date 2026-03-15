import mongoose from "mongoose";

const tariffConfigSchema = new mongoose.Schema({
  plant_id: { type: mongoose.Schema.Types.ObjectId, ref: "Plant", required: true },
  import_rate_per_kwh: Number,
  export_rate_per_kwh: Number,
  currency: String,
  effective_from: Date
});

export default mongoose.model("TariffConfig", tariffConfigSchema);