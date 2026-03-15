import mongoose from "mongoose";

const inverterSchema = new mongoose.Schema(
  {
    /* --------------------------------------------------- */
    /* RELATION */
    /* --------------------------------------------------- */

    plant_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plant",
      required: true,
      index: true
    },

    /* --------------------------------------------------- */
    /* BASIC INFO */
    /* --------------------------------------------------- */

    name: {
      type: String,
      trim: true,
      maxlength: 150
    },

    serial_number: {
      type: String,
      trim: true,
      maxlength: 100
    },

    manufacturer: {
      type: String,
      trim: true,
      maxlength: 100
    },

    model: {
      type: String,
      trim: true,
      maxlength: 100
    },

    /* --------------------------------------------------- */
    /* CAPACITY */
    /* --------------------------------------------------- */

    capacity_kw: {
      type: Number,
      min: 0
    },

    /* --------------------------------------------------- */
    /* ELECTRICAL CONFIG */
    /* --------------------------------------------------- */

    mppt_count: {
      type: Number,
      min: 0
    },

    string_count: {
      type: Number,
      min: 0
    },

    max_dc_voltage_v: {
      type: Number,
      min: 0
    },

    nominal_ac_voltage_v: {
      type: Number,
      min: 0
    },

    efficiency_pct: {
      type: Number,
      min: 0,
      max: 100
    },

    /* --------------------------------------------------- */
    /* FIRMWARE / PROTOCOL */
    /* --------------------------------------------------- */

    firmware_version: {
      type: String,
      trim: true,
      maxlength: 50
    },

    communication_protocol: {
      type: String,
      trim: true,
      maxlength: 50
    },

    operating_mode: {
      type: String,
      trim: true,
      maxlength: 50
    },

    /* --------------------------------------------------- */
    /* INSTALLATION */
    /* --------------------------------------------------- */

    installation_date: {
      type: Date
    },

    warranty_expiry_date: {
      type: Date
    },

    /* --------------------------------------------------- */
    /* STATUS */
    /* --------------------------------------------------- */

    status: {
      type: String,
      enum: ["ON", "OFF", "FAULT"],
      default: "OFF",
      index: true
    },

    /* --------------------------------------------------- */
    /* SYSTEM */
    /* --------------------------------------------------- */

    created_at: {
      type: Date,
      default: Date.now
    },

    is_deleted: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: false,
    versionKey: false
  }
);

/* --------------------------------------------------- */
/* INDEXES */
/* --------------------------------------------------- */

inverterSchema.index({ plant_id: 1, serial_number: 1 });
inverterSchema.index({ plant_id: 1, status: 1 });

/* --------------------------------------------------- */
/* EXPORT */
/* --------------------------------------------------- */

export default mongoose.model("Inverter", inverterSchema);