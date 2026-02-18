// src/alert-engine/strategies/escalation.strategy.js

export const shouldEscalate = (
  failureCount,
  escalationAfterCycles
) => {
  return failureCount >= escalationAfterCycles;
};