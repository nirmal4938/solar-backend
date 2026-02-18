// src/alert-engine/engine.js

import { rules } from "./ruleRegistry.js";
import { getContext, setContext } from "./contextStore.js";
import { transitionState } from "./stateMachine.js";
import { alertService } from "../services/alertService.js";

export const processTelemetry = async (telemetry) => {
  for (const rule of rules) {
    const context = getContext(
      telemetry.inverter_id,
      rule.id
    );

    const conditionMet = rule.evaluate(
      telemetry,
      context
    );

    const action = transitionState(
      context,
      conditionMet,
      rule.config
    );

    if (action === "TRIGGER") {
      await alertService.raiseAlert({
        plant_id: telemetry.plant_id,
        inverter_id: telemetry.inverter_id,
        alert_type: rule.id,
        severity: context.currentSeverity,
        message: `${rule.id} triggered`
      });
    }

    if (action === "ESCALATE") {
      await alertService.raiseAlert({
        plant_id: telemetry.plant_id,
        inverter_id: telemetry.inverter_id,
        alert_type: rule.id,
        severity: "HIGH",
        message: `${rule.id} escalated`
      });
    }

    if (action === "RESOLVE") {
      await alertService.resolveActiveAlert(
        telemetry.inverter_id,
        rule.id
      );
    }

    setContext(telemetry.inverter_id, rule.id, context);
  }
};