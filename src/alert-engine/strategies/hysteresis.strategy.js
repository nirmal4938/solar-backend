// src/alert-engine/strategies/hysteresis.strategy.js

/**
 * Prevent voltage oscillation alerts.
 */
export const voltageHysteresis = (
  voltage,
  context,
  upperTrigger = 440,
  lowerReset = 430
) => {
  if (context.state === "NORMAL") {
    return voltage > upperTrigger || voltage < 380;
  }

  if (context.state === "ACTIVE") {
    return voltage > lowerReset || voltage < 390;
  }

  return false;
};