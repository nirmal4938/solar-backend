import mongoose from "mongoose";

const userPlantAccessSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  plant_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Plant",
    required: true
  }
});

// Unique mapping
userPlantAccessSchema.index(
  { user_id: 1, plant_id: 1 },
  { unique: true }
);

export default mongoose.model("UserPlantAccess", userPlantAccessSchema);