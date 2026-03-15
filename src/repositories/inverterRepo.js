// =====================================================
// 🔧 INVERTER REPOSITORY
// Enterprise Class-Based Repository
// =====================================================

import Inverter from "../models/Inverter.js";
import GenerationLog from "../models/GenerationLog.js";
import Alert from "../models/Alert.js";
import MaintenanceLog from "../models/MaintenanceLog.js";
import Plant from "../models/Plant.js";
import mongoose from "mongoose";

export class InverterRepository {

  /* ======================================================
     BASIC QUERIES
  ====================================================== */
async findByPlant(plantId) {
  const rows = await Inverter.aggregate([
    {
      $match: {
        plant_id: new mongoose.Types.ObjectId(plantId),
      },
    },
    {
      $lookup: {
        from: "plants",
        localField: "plant_id",
        foreignField: "_id",
        as: "plant",
      },
    },
    {
      $unwind: "$plant",
    },
    {
      $project: {
        id: "$_id",
        name: 1,
        capacity_kw: 1,
        status: 1,
        serial_number: 1,
        created_at: 1,
        plant: {
          id: "$plant._id",
          name: "$plant.name",
          capacity_kw: "$plant.capacity_kw",
          location: "$plant.location",
          latitude: "$plant.latitude",
          longitude: "$plant.longitude",
        },
      },
    },
  ]);

  return rows;
}

   async findAllByOrganization(organizationId) {

    const plants = await Plant.find({
      organization_id: organizationId,
      // is_deleted: false,
    }).select("_id");

    const plantIds = plants.map((p) => p._id);

    return Inverter.find({
      plant_id: { $in: plantIds },
      // is_deleted: false,
    })
      .select(
        "name capacity_kw status serial_number plant_id created_at"
      )
      .lean();
  }

  async findByOrganization(organizationId) {
    // Assuming each inverter has plant_id -> Plant -> organization_id
    // Use populate or aggregation to filter by org
    return Inverter.aggregate([
      {
        $lookup: {
          from: "plants",
          localField: "plant_id",
          foreignField: "_id",
          as: "plant"
        }
      },
      { $unwind: "$plant" },
      { $match: { "plant.organization_id": organizationId, is_deleted: false } },
      {
        $project: {
          name: 1,
          capacity_kw: 1,
          status: 1,
          serial_number: 1,
          plant_id: 1,
          created_at: 1
        }
      }
    ]);
  }

  async findById(id) {
    return Inverter.findOne({
      _id: id,
      is_deleted: false,
    }).lean();
  }

  async create(data) {
    return Inverter.create(data);
  }

  async update(id, data) {
    return Inverter.findOneAndUpdate(
      { _id: id, is_deleted: false },
      data,
      { new: true }
    ).lean();
  }

  async softDelete(id) {
    return Inverter.findByIdAndUpdate(
      id,
      { is_deleted: true, deleted_at: new Date() },
      { new: true }
    ).lean();
  }

  async updateStatus(id, status) {
    return Inverter.findOneAndUpdate(
      { _id: id, is_deleted: false },
      { status },
      { new: true }
    ).lean();
  }

  /* ======================================================
     TELEMETRY
  ====================================================== */
  async getLatestTelemetry(inverterId) {
    return GenerationLog.findOne({ inverter_id: inverterId })
      .sort({ timestamp: -1 })
      .lean();
  }

  async getLogs(inverterId, from, to) {
    return GenerationLog.find({
      inverter_id: inverterId,
      timestamp: { $gte: from, $lte: to },
    })
      .sort({ timestamp: 1 })
      .lean();
  }

  /* ======================================================
     ALERTS
  ====================================================== */
  async getActiveAlerts(inverterId) {
    return Alert.find({
      inverter_id: inverterId,
      status: { $in: ["ACTIVE", "ESCALATED"] },
    }).lean();
  }

  async getAlertStats(inverterId) {
    return Alert.aggregate([
      { $match: { inverter_id: inverterId } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);
  }

  /* ======================================================
     MAINTENANCE
  ====================================================== */
  async getMaintenanceLogs(inverterId) {
    return MaintenanceLog.find({ inverter_id: inverterId })
      .sort({ performed_at: -1 })
      .lean();
  }

  async addMaintenanceLog(data) {
    return MaintenanceLog.create(data);
  }
}