// =====================================================
// 🌤 WEATHER REPOSITORY
// Class-Based Implementation
// =====================================================

import WeatherLog from "../models/WeatherLog.js";

export class WeatherRepository {

  /**
   * Get weather data for a plant between start and end dates
   * Aggregates by timestamp and returns irradiance
   * @param {string} plantId
   * @param {Date} start
   * @param {Date} end
   * @returns {Promise<Array>}
   */
  async findDayTimeSeries(plantId, start, end) {
    return WeatherLog.aggregate([
      {
        $match: {
          plant_id: plantId,
          timestamp: { $gte: start, $lte: end }
        }
      },
      {
        $project: {
          _id: "$timestamp",
          irradiance_wm2: 1
        }
      },
      { $sort: { _id: 1 } }
    ]);
  }
 async findLatestByPlant(plantId) {
  const latestDoc = await WeatherLog
    .find({ plant_id: plantId })
    .sort({ timestamp: -1 })
    .limit(1)
    .lean();

  if (!latestDoc.length) return null;
  const latestTimestamp = latestDoc[0].timestamp;

  const aggregated = await WeatherLog.aggregate([
    { $match: { plant_id: plantId, timestamp: latestTimestamp } },
    {
      $group: {
        _id: null,
        irradiance_wm2: { $avg: "$irradiance_wm2" },
        temperature_c: { $avg: "$temperature_c" },
        cloud_cover: { $avg: "$cloud_cover" }
      }
    }
  ]);

  return aggregated[0] || { irradiance_wm2: 0, temperature_c: 0, cloud_cover: 0 };
}

}