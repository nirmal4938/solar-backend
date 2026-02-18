// src/repositories/alertRepo.js
import Alert from "../models/Alert.js";

export const alertRepo = {
  create(alert) {
    return Alert.create(alert);
  },

  findActiveByPlant(plantId) {
    return Alert.find({
      plant_id: plantId,
      resolved_at: null
    }).sort({ triggered_at: -1 });
  },

  resolve(alertId) {
    return Alert.findByIdAndUpdate(alertId, {
      resolved_at: new Date()
    });
  }
};