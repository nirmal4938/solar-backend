// src/alert-engine/contextStore.js

const contextMap = new Map();

/**
 * Key format:
 * inverterId_ruleId
 */
export const getContext = (inverterId, ruleId) => {
  const key = `${inverterId}_${ruleId}`;

  if (!contextMap.has(key)) {
    contextMap.set(key, {
      state: "NORMAL",
      failureCount: 0,
      successCount: 0,
      currentSeverity: "MEDIUM",
      lastTriggeredAt: null,
      cooldownStart: null
    });
  }

  return contextMap.get(key);
};

export const setContext = (inverterId, ruleId, context) => {
  const key = `${inverterId}_${ruleId}`;
  contextMap.set(key, context);
};