// src/alert-engine/rules/voltage.rule.js

import { voltageHysteresis } from "../strategies/hysteresis.strategy.js";

export const voltageRule = {
  id: "GRID_VOLTAGE_ABNORMAL",

  config: {
    debounceCycles: 3,
    escalationAfterCycles: 6,
    cooldownMinutes: 10
  },

  evaluate(telemetry, context) {
    return voltageHysteresis(
      telemetry.voltage_v,
      context
    );
  }
};