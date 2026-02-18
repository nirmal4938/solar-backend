// src/alert-engine/ruleRegistry.js

import { inverterOfflineRule } from "./rules/inverterOffline.rule.js";
import { lowGenerationRule } from "./rules/lowGeneration.rule.js";
import { voltageRule } from "./rules/voltage.rule.js";

export const rules = [
  inverterOfflineRule,
  lowGenerationRule,
  voltageRule
];