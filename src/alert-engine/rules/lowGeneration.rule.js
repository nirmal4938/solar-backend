// src/alert-engine/rules/lowGeneration.rule.js

export const lowGenerationRule = {
  id: "LOW_GENERATION",

  config: {
    debounceCycles: 3,
    escalationAfterCycles: 6,
    cooldownMinutes: 10
  },

  evaluate(telemetry, context) {
    const hour = new Date().getHours();

    if (hour < 9 || hour > 16) return false;

    return (
      telemetry.power_kw <
      telemetry.capacity_kw * 0.2
    );
  }
};