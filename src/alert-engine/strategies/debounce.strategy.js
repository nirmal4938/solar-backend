// src/alert-engine/strategies/debounce.strategy.js

export const debouncePassed = (failureCount, requiredCycles) => {
  return failureCount >= requiredCycles;
};