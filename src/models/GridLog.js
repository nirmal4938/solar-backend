import mongoose from "mongoose";

const gridLogSchema = new mongoose.Schema({
  plant_id: { type: mongoose.Schema.Types.ObjectId, ref: "Plant", required: true },
  timestamp: { type: Date, required: true },
  import_kw: Number,
  export_kw: Number,
  import_kwh: Number,
  export_kwh: Number
});

gridLogSchema.index({ plant_id: 1, timestamp: 1 });

export default mongoose.model("GridLog", gridLogSchema);