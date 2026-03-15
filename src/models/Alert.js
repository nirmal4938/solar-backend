import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
{
  organization_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Organization",
    required: true,
    index: true
  },

  /* 🔥 Performance optimization */
  plant_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Plant",
    index: true
  },

  entity_type: {
    type: String,
    enum: [
      "ORGANIZATION",
      "PLANT",
      "INVERTER",
      "BATTERY",
      "GRID",
      "METER",
      "SYSTEM"
    ],
    required: true
  },

  entity_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },

  rule_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "AlertRule",
    required: true
  },

  severity: {
    type: String,
    enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
    required: true
  },

  status: {
    type: String,
    enum: [
      "ACTIVE",
      "ACKNOWLEDGED",
      "RESOLVED",
      "ESCALATED",
      "CLOSED"
    ],
    default: "ACTIVE"
  },

  message: String,

  triggered_value: Number,
  threshold_value: Number,

  metadata: mongoose.Schema.Types.Mixed,

  triggered_at: {
    type: Date,
    required: true
  },

  acknowledged_at: Date,
  resolved_at: Date,

  acknowledged_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }

},
{
  timestamps: { createdAt: "created_at", updatedAt: false }
}
);

/* ===============================
   ENTERPRISE INDEX STRATEGY
=============================== */

/* Main query path */
alertSchema.index({
  organization_id: 1,
  plant_id: 1,
  status: 1
});

/* Entity lookup */
alertSchema.index({
  entity_type: 1,
  entity_id: 1
});

/* Timeline queries */
alertSchema.index({
  status: 1,
  triggered_at: -1
});

/* Rule lookup */
alertSchema.index({
  rule_id: 1
});

/* Prevent duplicate ACTIVE alerts */
alertSchema.index(
{
  rule_id: 1,
  entity_type: 1,
  entity_id: 1,
  status: 1
},
{
  unique: true,
  partialFilterExpression: { status: "ACTIVE" }
}
);

export default mongoose.models.Alert ||
mongoose.model("Alert", alertSchema);