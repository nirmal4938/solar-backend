// src/alert-engine/processTelemetry.js

import AlertRule from "../models/AlertRule.js";
import Alert from "../models/Alert.js";

export async function processTelemetry(telemetry) {
  if (!telemetry?.plant_id) return;

  const rules = await AlertRule.find({
    is_active: true,
    $or: [
      { plant_id: telemetry.plant_id },
      { plant_id: null }
    ]
  }).lean();

  for (const rule of rules) {
    if (!rule.condition_expression) continue;

    const triggered = evaluateCondition(
      rule.condition_expression,
      telemetry
    );

    if (triggered) {
      await raiseAlert(rule, telemetry);
    } else {
      await resolveAlert(rule, telemetry);
    }
  }
}

function evaluateCondition(expression, data) {
  try {
    const func = new Function(
      ...Object.keys(data),
      `return ${expression}`
    );
    return func(...Object.values(data));
  } catch (err) {
    console.error("Rule evaluation error:", err.message);
    return false;
  }
}