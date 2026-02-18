import { INVERTER_STATUS } from "../utils/constants.js";

export const randomInverterStatus = () => {
  const rand = Math.random();

  if (rand < 0.85) return INVERTER_STATUS.ON;
  if (rand < 0.95) return INVERTER_STATUS.OFF;
  return INVERTER_STATUS.FAULT;
};