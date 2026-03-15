import mongoose from "mongoose";

const organizationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      trim: true
    },

    subscription_plan: {
      type: String,
      enum: ["BASIC", "PRO", "ENTERPRISE"],
      default: "BASIC"
    },

    subscription_status: {
      type: String,
      enum: ["TRIAL", "ACTIVE", "SUSPENDED", "CANCELLED"],
      default: "TRIAL"
    },

    subscription_start_date: Date,
    subscription_end_date: Date,

    max_plants: Number,
    max_users: Number,

    is_active: {
      type: Boolean,
      default: true
    },

    is_deleted: {
      type: Boolean,
      default: false
    },

    deleted_at: Date
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);

export default mongoose.model("Organization", organizationSchema);