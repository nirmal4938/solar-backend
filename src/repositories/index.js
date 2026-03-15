// =====================================================
// 📦 REPOSITORY REGISTRY (Dependency Container)
// Single source of truth for repo instances
// =====================================================

// Core
import { OrganizationRepository } from "./organization.repository.js";
import { UserRepository } from "./user.repository.js";
import { RoleRepository } from "./role.repository.js";
import { PermissionRepository } from "./permission.repository.js";
import { UserRoleRepository } from "./userRole.repository.js";

// Infra
import { PlantRepository } from "./plant.repository.js";
import { InverterRepository } from "./inverterRepo.js";
import { BatteryRepository } from "./battery.repository.js";

// Logs
import { GenerationRepository } from "./generationRepo.js";
import { ConsumptionRepository } from "./consumptionRepository.js";
import { GridRepository } from "./gridRepo.js";
import { WeatherRepository } from "./weatherRepo.js";
import { BatteryLogRepository } from "./batteryLog.repository.js";

// Energy
import { DailySummaryRepository } from "./dailySummaryRepo.js";
import { DailyEnergySummaryRepository } from "./summary.repository.js";
import { EnergyFlowRepository } from "./energyFlowRepository.js";

// Billing
import { BillingRepository } from "./billing.repository.js";

// Alerts
import { AlertRepository } from "./alert.repository.js";
import { AlertRuleRepo } from "./alertRule.repository.js";

// AI
// import { AIRepository } from "./ai.repository.js";

/* ===================================================== */
/* ✅ SINGLE INSTANTIATED OBJECT */
/* ===================================================== */

export const repositories = {
  // Core
  organizationRepository: new OrganizationRepository(),
  userRepository: new UserRepository(),
  roleRepository: new RoleRepository(),
  permissionRepository: new PermissionRepository(),
  userRoleRepository: new UserRoleRepository(),

  // Infra
  plantRepository: new PlantRepository(),
  inverterRepo: new InverterRepository(),
  batteryRepo: new BatteryRepository(),

  // Logs
  generationRepo: new GenerationRepository(),
  consumptionRepo: new ConsumptionRepository(),
  gridRepo: new GridRepository(),
  weatherRepo: new WeatherRepository(),
  batteryLogRepo: new BatteryLogRepository(),

  // Energy
  dailySummaryRepo: new DailySummaryRepository(),
  summaryRepo: new DailyEnergySummaryRepository(),
  energyFlowRepo: new EnergyFlowRepository(),

  // Billing
  billingRepo: new BillingRepository(),

  // Alerts
  alertRepo: new AlertRepository(),
  alertRuleRepo: new AlertRuleRepo(),

  // AI
//   aiRepo: new AIRepository()
};