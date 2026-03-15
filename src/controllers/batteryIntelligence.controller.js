import batteryIntelligenceService from "../services/batteryIntelligenceService.js";

const getBatteryIntelligence = async (req, res, next) => {
  try {
    const { plantId } = req.query;   // optional
    const userId = req.user?.id || null;

    const response =
      await batteryIntelligenceService.buildBatteryIntelligence({
        plantId,
        userId
      });

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export default {
  getBatteryIntelligence
};