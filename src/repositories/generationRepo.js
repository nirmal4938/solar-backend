// src/repositories/generationRepo.js
import GenerationLog from "../models/GenerationLog.js";

export const generationRepo = {
  insert(log) {
    return GenerationLog.create(log);
  },

  insertMany(logs) {
    return GenerationLog.insertMany(logs);
  },

  findByPlantAndDate(plantId, start, end) {
    return GenerationLog.find({
      plant_id: plantId,
      timestamp: { $gte: start, $lte: end }
    }).sort({ timestamp: 1 });
  },

  findForAggregation(plantId, start, end) {
    return GenerationLog.aggregate([
      {
        $match: {
          plant_id: plantId,
          timestamp: { $gte: start, $lte: end }
        }
      }
    ]);
  }
};