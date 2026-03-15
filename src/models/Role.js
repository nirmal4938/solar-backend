import mongoose from "mongoose";

const roleSchema = new mongoose.Schema(
  {
    organization_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    description: String,

    is_system_role: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);

// Unique per organization
roleSchema.index({ organization_id: 1, name: 1 }, { unique: true });

export default mongoose.model("Role", roleSchema);