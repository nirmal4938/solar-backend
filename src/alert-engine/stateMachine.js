// src/alert-engine/stateMachine.js

export const AlertState = {
  NORMAL: "NORMAL",
  ACTIVE: "ACTIVE",
  COOLDOWN: "COOLDOWN"
};

export const transitionState = (context, conditionMet, config) => {
  const now = Date.now();

  // ================= CONDITION TRUE =================
  if (conditionMet) {
    context.failureCount++;
    context.successCount = 0;

    // Debounce logic
    if (
      context.state === AlertState.NORMAL &&
      context.failureCount >= config.debounceCycles
    ) {
      context.state = AlertState.ACTIVE;
      context.lastTriggeredAt = now;
      return "TRIGGER";
    }

    // Escalation logic
    if (
      context.state === AlertState.ACTIVE &&
      context.failureCount >= config.escalationAfterCycles &&
      context.currentSeverity === "MEDIUM"
    ) {
      context.currentSeverity = "HIGH";
      return "ESCALATE";
    }

    return "NO_CHANGE";
  }

  // ================= CONDITION FALSE =================
  context.successCount++;
  context.failureCount = 0;

  if (context.state === AlertState.ACTIVE) {
    context.state = AlertState.COOLDOWN;
    context.cooldownStart = now;
    return "RESOLVE";
  }

  if (context.state === AlertState.COOLDOWN) {
    const elapsedMinutes =
      (now - context.cooldownStart) / (1000 * 60);

    if (elapsedMinutes >= config.cooldownMinutes) {
      context.state = AlertState.NORMAL;
      context.currentSeverity = "MEDIUM";
      return "RESET";
    }
  }

  return "NO_CHANGE";
};