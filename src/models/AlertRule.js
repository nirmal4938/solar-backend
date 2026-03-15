import mongoose from "mongoose";

const alertRuleSchema = new mongoose.Schema(
  {
    /* ===============================
       TENANCY
    =============================== */

    organization_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true
    },

    plant_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plant",
      default: null
    },

    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    /* ===============================
       RULE DEFINITION
    =============================== */

    rule_name: {
      type: String,
      required: true,
      trim: true
    },

    rule_type: {
      type: String,
      enum: ["OPERATIONAL", "PERFORMANCE", "FINANCIAL", "ESG"],
      required: true
    },

    scope_level: {
      type: String,
      enum: ["ORGANIZATION", "PLANT", "INVERTER", "BATTERY"],
      required: true
    },

    condition_expression: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },

    evaluation_frequency: {
      type: String,
      enum: ["REALTIME", "HOURLY", "DAILY", "MONTHLY"],
      required: true
    },

    /* ===============================
       BEHAVIOR CONFIG
    =============================== */

    severity: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
      required: true
    },

    priority: {
      type: Number,
      default: 1
    },

    cooldown_minutes: {
      type: Number,
      default: 0
    },

    notification_channels: {
      type: [String],
      enum: ["DASHBOARD", "EMAIL", "SMS", "WHATSAPP", "WEBHOOK"],
      default: ["DASHBOARD"]
    },

    auto_resolve: {
      type: Boolean,
      default: false
    },

    is_active: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

/* ===============================
   ENTERPRISE INDEXING
=============================== */

// Prevent duplicate rule names per plant/org
alertRuleSchema.index(
  { organization_id: 1, plant_id: 1, rule_name: 1 },
  { unique: true }
);

// Filtering & cron optimization
alertRuleSchema.index({ rule_type: 1 });
alertRuleSchema.index({ evaluation_frequency: 1 });
alertRuleSchema.index({ organization_id: 1, is_active: 1 });

export default mongoose.models.AlertRule ||
  mongoose.model("AlertRule", alertRuleSchema);