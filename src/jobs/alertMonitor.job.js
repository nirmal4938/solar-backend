import Alert from "../models/Alert.js";
import Inverter from "../models/Inverter.js";
import { ALERT_TYPES } from "../utils/constants.js";
import { logger } from "../utils/logger.js";

export const alertMonitorJob = async () => {
  const downInverters = await Inverter.find({ status: "FAULT" });

  for (const inv of downInverters) {
    await Alert.create({
      plant_id: inv.plant_id,
      type: ALERT_TYPES.INVERTER_DOWN,
      message: `Inverter ${inv.name} is down`,
      severity: "HIGH"
    });
  }

  if (downInverters.length) {
    logger.warn("Inverter alerts generated", {
      count: downInverters.length
    });
  }
};