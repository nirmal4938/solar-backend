// src/alert-engine/rules/inverterOffline.rule.js

export const inverterOfflineRule = {
  id: "INVERTER_OFFLINE",

  config: {
    debounceCycles: 2,
    escalationAfterCycles: 5,
    cooldownMinutes: 5
  },

  evaluate(telemetry) {
    return telemetry.status !== "ON";
  }
};