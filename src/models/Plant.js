import mongoose from "mongoose";

const plantSchema = new mongoose.Schema({
  organization_id: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true },
  name: { type: String, required: true },
  capacity_kw: { type: Number, required: true },
  location: String,
  latitude: Number,
  longitude: Number,
  commissioning_date: Date,
  plant_type: { type: String, enum: ["RESIDENTIAL","INDUSTRIAL","UTILITY"] },
  created_at: { type: Date, default: Date.now }
});

export default mongoose.model("Plant", plantSchema);