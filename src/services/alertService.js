// src/services/alertService.js
import { alertRepo } from "../repositories/alertRepo.js";

export const alertService = {
  async raiseAlert(data) {
    return alertRepo.create({
      ...data,
      triggered_at: new Date()
    });
  },

  async getActiveAlerts(plantId) {
    return alertRepo.findActiveByPlant(plantId);
  }
};