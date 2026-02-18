// src/services/inverterService.js
import Inverter from "../models/Inverter.js";

export const inverterService = {
  async getByPlant(plantId) {
    return Inverter.find({ plant_id: plantId });
  },

  async updateStatus(inverterId, status) {
    return Inverter.findByIdAndUpdate(inverterId, { status });
  }
};