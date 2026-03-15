// src/repositories/alertRepo.js
import mongoose from "mongoose";
import Alert from "../models/Alert.js";

export const alertRepo = {

  // Create a new alert
  create(alert) {
    return Alert.create(alert);
  },

  // Generic findOne by filter
  findOne(filter) {
    return Alert.findOne(filter);
  },

  // Find active alerts for a plant
  findActiveByPlant(plantId) {
    return Alert.find({
      plant_id: plantId,
      status: "ACTIVE"
    }).sort({ triggered_at: -1 });
  },

  // Find historical alerts for a plant
async findHistoryByPlant(plantId) {

    const plantObjectId = new mongoose.Types.ObjectId(plantId);

    return Alert.aggregate([

      {
        $match: {
          plant_id: plantObjectId
        }
      },

      /* JOIN PLANT */

      {
        $lookup: {
          from: "plants",
          localField: "plant_id",
          foreignField: "_id",
          as: "plant"
        }
      },

      {
        $unwind: {
          path: "$plant",
          preserveNullAndEmptyArrays: true
        }
      },

      /* JOIN RULE */

      {
        $lookup: {
          from: "alert_rules",
          localField: "rule_id",
          foreignField: "_id",
          as: "rule"
        }
      },

      {
        $unwind: {
          path: "$rule",
          preserveNullAndEmptyArrays: true
        }
      },

      /* JOIN ACK USER */

      {
        $lookup: {
          from: "users",
          localField: "acknowledged_by",
          foreignField: "_id",
          as: "ackUser"
        }
      },

      {
        $unwind: {
          path: "$ackUser",
          preserveNullAndEmptyArrays: true
        }
      },

      /* COMPUTED FIELDS */

      {
        $addFields: {

          plant_name: "$plant.name",

          rule_name: "$rule.rule_name",

          acknowledged_by_name: "$ackUser.name",

          age_minutes: {
            $divide: [
              { $subtract: [new Date(), "$triggered_at"] },
              1000 * 60
            ]
          }

        }
      },

      /* CLEAN RESPONSE */

      {
        $project: {

          id: "$_id",

          plant_id: 1,
          plant_name: 1,

          entity_type: 1,
          entity_id: 1,

          rule_id: 1,
          rule_name: 1,

          severity: 1,
          status: 1,

          message: 1,

          triggered_value: 1,
          threshold_value: 1,

          triggered_at: 1,
          acknowledged_at: 1,
          resolved_at: 1,

          acknowledged_by_name: 1,

          metadata: 1
        }
      },

      {
        $sort: { triggered_at: -1 }
      }

    ]);

  },

  // Find active alert by inverter and type
  findActiveByInverterAndType(inverter_id, alert_type) {
    return Alert.findOne({
      inverter_id,
      alert_type,
      status: "ACTIVE"
    });
  },

  // Find active alert by rule and target (plant/inverter/battery)
  findActiveByRuleAndTarget(rule_id, target) {
    return Alert.findOne({
      rule_id,
      plant_id: target._id,
      inverter_id: target.inverter_id || null,
      battery_id: target.battery_id || null,
      alert_type: target.rule_type, // this works if rule_type = alert_type
      status: "ACTIVE"
    });
  },

  // Update an alert by ID
  update(alertId, updateData) {
    return Alert.findByIdAndUpdate(alertId, updateData, { new: true });
  },

  // Resolve an alert by ID
  resolve(alertId, resolvedAt = new Date()) {
    return Alert.findByIdAndUpdate(
      alertId,
      { status: "RESOLVED", resolved_at: resolvedAt },
      { new: true }
    );
  }
};