import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    organization_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true
    },

    name: {
      type: String,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password_hash: {
      type: String,
      required: true
    },

    is_active: {
      type: Boolean,
      default: true
    },

    last_login_at: {
      type: Date
    },

    is_deleted: {
      type: Boolean,
      default: false
    },

    deleted_at: {
      type: Date
    }
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);

export default mongoose.model("User", userSchema);