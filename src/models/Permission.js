import mongoose from "mongoose";

const permissionSchema = new mongoose.Schema({
  resource: { type: String, required: true },
  action: { type: String, required: true },
  description: String,
});

permissionSchema.index({ resource: 1, action: 1 }, { unique: true });

export default mongoose.model("Permission", permissionSchema);