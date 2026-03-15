// src/alert-engine/utils/simulationFaultInjector.js

import AlertRule from "../../models/AlertRule.js";

const faultState = new Map();
let ruleCache = null;

// Load active rules dynamically
async function getActiveRules() {
  if (!ruleCache) {
    const rules = await AlertRule.find({ is_active: true }).lean();
    ruleCache = rules.filter(r => r.rule_name && r.condition_expression);
  }
  return ruleCache;
}

export async function injectFaults(telemetry) {
  const {
    inverter_id,
    plant_id,
    status,
    power_kw,
    voltage_v
  } = telemetry;

  if (!inverter_id || process.env.SIMULATION_MODE !== "TEST") {
    return telemetry;
  }

  const rules = await getActiveRules();
  if (!rules.length) return telemetry;

  let state = faultState.get(inverter_id) || {
    activeRule: null,
    remaining: 0
  };

  // Continue existing simulated fault
  if (state.activeRule && state.remaining > 0) {
    state.remaining--;
    faultState.set(inverter_id, state);
    return applyDynamicFault(state.activeRule, telemetry);
  }

  // Randomly activate new rule
  if (Math.random() < 0.1) {
    const randomRule = rules[Math.floor(Math.random() * rules.length)];

    state.activeRule = randomRule;
    state.remaining = 3 + Math.floor(Math.random() * 3);

    faultState.set(inverter_id, state);
    return applyDynamicFault(randomRule, telemetry);
  }

  state.activeRule = null;
  state.remaining = 0;
  faultState.set(inverter_id, state);

  return telemetry;
}

// Generic fault modifier
function applyDynamicFault(rule, telemetry) {
  const modified = { ...telemetry };

  // Basic intelligent mutation based on condition expression
  const expr = rule.condition_expression;

  if (expr.includes("power_kw")) {
    modified.power_kw = 0;
  }

  if (expr.includes("voltage_v")) {
    modified.voltage_v = 440;
  }

  if (expr.includes("status")) {
    modified.status = "OFF";
  }

  return modified;
}