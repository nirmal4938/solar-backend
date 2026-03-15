// seed_full_demo.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Core Models
import Organization from "../models/Organization.js";
import User from "../models/User.js";
import Plant from "../models/Plant.js";
import Inverter from "../models/Inverter.js";
import Battery from "../models/Batteries.js"
import AlertRule from "../models/AlertRule.js";
import TariffConfig from "../models/TariffConfig.js";

// ESG / Intelligence
import CarbonFactor from "../models/CarbonFactor.js";
import CarbonCreditMarket from "../models/CarbonCreditMarket.js";
import EnvironmentalEquivalencyFactors from "../models/EnvironmentalEquivalencyFactors.js";
import ESGReports from "../models/ESGReports.js";
import CarbonImpactSummary from "../models/CarbonImpactSummary.js";
import carbonCalculationAudit from "../models/carbonCalculationAudit.js";
import DailyForecast from "../models/DailyForecast.js";
import ForecastDeviation from "../models/ForecastDeviation.js";
import AiKpiScore from "../models/AiKpiScore.js";

// RBAC
import Role from "../models/Role.js";
import Permission from "../models/Permission.js";
import RolePermission from "../models/RolePermission.js";
import UserRole from "../models/UserRole.js";

// Alert Rule Templates
import { ALERT_RULE_TEMPLATES } from "./config/alertRuleTemplates.js";

const MONGO_URI = "mongodb+srv://nirmal_mongo_db:lIVAxqEqVue786eP@lms.hgumitz.mongodb.net/solar-db?retryWrites=true&w=majority";

const ORG_PLAN_CONFIG = {
  BASIC: { max_plants: 1, max_users: 3 },
  PRO: { max_plants: 5, max_users: 20 },
  ENTERPRISE: { max_plants: 999, max_users: 999 },
};

async function seedFullDemo() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // -----------------------------------
    // Clear Collections (safe order)
    // -----------------------------------
    await AiKpiScore.deleteMany({});
    await ForecastDeviation.deleteMany({});
    await DailyForecast.deleteMany({});
    await carbonCalculationAudit.deleteMany({});
    await CarbonImpactSummary.deleteMany({});
    await ESGReports.deleteMany({});
    await Inverter.deleteMany({});
    await Battery.deleteMany({});
    await AlertRule.deleteMany({});
    await TariffConfig.deleteMany({});
    await Plant.deleteMany({});
    await User.deleteMany({});
    await Organization.deleteMany({});
    await Role.deleteMany({});
    await Permission.deleteMany({});
    await RolePermission.deleteMany({});
    await UserRole.deleteMany({});
    await CarbonFactor.deleteMany({});
    await CarbonCreditMarket.deleteMany({});
    await EnvironmentalEquivalencyFactors.deleteMany({});
    console.log("🧹 Collections cleared");

    // -----------------------------------
    // 1️⃣ Organization
    // -----------------------------------
    const subscriptionStart = new Date("2024-01-01");
    const subscriptionEnd = new Date("2025-01-01");
    const selectedPlan = "PRO";

    const org = await Organization.create({
      name: "Solar Demo Organization",
      email: "admin@solardemo.com",
      subscription_plan: selectedPlan,
      subscription_status: "ACTIVE",
      subscription_start_date: subscriptionStart,
      subscription_end_date: subscriptionEnd,
      max_plants: ORG_PLAN_CONFIG[selectedPlan].max_plants,
      max_users: ORG_PLAN_CONFIG[selectedPlan].max_users,
      is_active: true,
      is_deleted: false,
    });

    // -----------------------------------
    // 2️⃣ Admin User
    // -----------------------------------
    const hashedPassword = await bcrypt.hash("demo123", 10);
    const adminUser = await User.create({
      organization_id: org._id,
      name: "Admin User",
      email: "admin@solardemo.com",
      password_hash: hashedPassword,
    });

    // -----------------------------------
    // 3️⃣ Plant
    // -----------------------------------
    const TOTAL_CAPACITY = 250;
    const INVERTER_COUNT = 5;
    const INVERTER_CAPACITY = TOTAL_CAPACITY / INVERTER_COUNT;

    const plant = await Plant.create({
      organization_id: org._id,
      name: "Patna Industrial Solar Plant",
      capacity_kw: TOTAL_CAPACITY,
      location: "Patna, Bihar",
      latitude: 25.5941,
      longitude: 85.1376,
      commissioning_date: new Date("2024-01-01"),
      plant_type: "INDUSTRIAL",
    });

    // -----------------------------------
    // 4️⃣ Battery
    // -----------------------------------
    const battery = await Battery.create({
      plant_id: plant._id,
      name: "Main Lithium BESS",
      capacity_kwh: 500,
      usable_capacity_kwh: 450,
      max_charge_kw: 250,
      max_discharge_kw: 250,
      round_trip_efficiency_pct: 92,
      depth_of_discharge_pct: 90,
      soc_percent: 50,
      health_pct: 100,
      status: "IDLE",
      commissioning_date: new Date("2024-01-15"),
    });

    console.log("🔋 Battery Created");

    // -----------------------------------
    // 5️⃣ Inverters
    // -----------------------------------
    const inverters = [];
    for (let i = 1; i <= INVERTER_COUNT; i++) {
      inverters.push({
        plant_id: plant._id,
        name: `INV-${i}`,
        capacity_kw: INVERTER_CAPACITY,
        status: "ON",
        serial_number: `PATNA-INV-${i}`,
        last_heartbeat: new Date(),
        firmware_version: "1.0.0",
        manufacturer: "SMA Demo",
      });
    }
    await Inverter.insertMany(inverters);
    console.log("⚡ Inverters Created");

    // -----------------------------------
    // 6️⃣ Alert Rules
    // -----------------------------------
    const preparedRules = ALERT_RULE_TEMPLATES.map(template => ({
      ...template,
      organization_id: org._id,
      plant_id: template.scope_level !== "ORGANIZATION" ? plant._id : null,
      created_by: adminUser._id,
      is_active: true,
    }));
    await AlertRule.insertMany(preparedRules);
    console.log("🚨 Alert Rules Created");

    // -----------------------------------
    // 7️⃣ Tariff Config
    // -----------------------------------
    await TariffConfig.create({
      plant_id: plant._id,
      import_rate_per_kwh: 7,
      export_rate_per_kwh: 5,
      currency: "INR",
      effective_from: new Date(),
    });
    console.log("💰 Tariff Config Created");

    // -----------------------------------
    // 8️⃣ ESG / Carbon Reference
    // -----------------------------------
    await CarbonFactor.create({
      country: "India",
      state: "Bihar",
      region: "Eastern Grid",
      grid_emission_factor_location_kg_per_kwh: 0.82,
      grid_emission_factor_market_kg_per_kwh: 0.78,
      source_reference: "CEA",
      methodology_version: "CEA_2024_v1",
      data_source_url: "https://cea.nic.in/",
      valid_from: new Date("2024-01-01"),
      valid_to: null,
    });

    await CarbonCreditMarket.insertMany([
      {
        market_name: "IEX",
        credit_type: "REC",
        price_per_tonne: 1200,
        currency: "INR",
        valid_from: new Date("2024-01-01"),
        source_reference: "Indian Energy Exchange Demo",
      },
      {
        market_name: "VERRA",
        credit_type: "VER",
        price_per_tonne: 14,
        currency: "USD",
        valid_from: new Date("2024-01-01"),
        source_reference: "Voluntary Market Demo",
      },
    ]);

    await EnvironmentalEquivalencyFactors.insertMany([
      {
        factor_type: "TREE_ABSORPTION",
        value_per_unit: 21,
        unit: "kg_per_year",
        source_reference: "Environmental Study 2024",
        valid_from: new Date("2024-01-01"),
      },
      {
        factor_type: "DIESEL_OFFSET",
        value_per_unit: 2.68,
        unit: "kg_per_liter",
        source_reference: "EPA Combustion Data",
        valid_from: new Date("2024-01-01"),
      },
      {
        factor_type: "COAL_OFFSET",
        value_per_unit: 2.42,
        unit: "kg_per_kg",
        source_reference: "IEA Fuel Data",
        valid_from: new Date("2024-01-01"),
      },
    ]);

    console.log("🌍 ESG Reference Data Seeded");

    // -----------------------------------
    // 9️⃣ AI KPI Scores
    // -----------------------------------
    await AiKpiScore.create({
      plant_id: plant._id,
      date: new Date("2024-01-01"),
      energy_efficiency_score: 95,
      reliability_score: 98,
      anomaly_score: 5,
      grid_dependency_risk_score: 20,
      overall_intelligence_score: 92,
      battery_efficiency_score: 95,
      arbitrage_optimization_score: 90,
      peak_shaving_score: 85,
      battery_health_score: 100,
      generated_at: new Date(),
    });

    // -----------------------------------
    // 🔟 Daily Forecast + Deviations
    // -----------------------------------
    const forecastDate = new Date("2024-01-02");
    await DailyForecast.create({
      plant_id: plant._id,
      date: forecastDate,
      expected_generation_kwh: 1200,
      expected_peak_kw: 260,
      forecast_model: "WEATHER_BASED",
      confidence_pct: 90,
      created_at: new Date(),
    });

    await ForecastDeviation.create({
      plant_id: plant._id,
      date: forecastDate,
      expected_generation_kwh: 1200,
      actual_generation_kwh: 1100,
      deviation_kwh: 100,
      deviation_pct: 8.3,
      deviation_category: "UNDERPERFORM",
      root_cause_tag: "WEATHER",
      created_at: new Date(),
    });

    // -----------------------------------
    // 1️⃣1️⃣ Carbon Impact Summary + Audit
    // -----------------------------------
    await CarbonImpactSummary.create({
      plant_id: plant._id,
      date: forecastDate,
      solar_generation_kwh: 1100,
      grid_emission_factor_used: 0.82,
      emission_factor_type: "LOCATION",
      avoided_emissions_kg: 90,
      avoided_emissions_tonnes: 0.09,
      net_emissions_kg: 900,
      carbon_intensity_kg_per_kwh: 0.82,
      carbon_credit_price_used: 1200,
      carbon_credit_revenue: 108000,
      trees_equivalent: 4.2,
      diesel_offset_liters: 33.6,
      methodology_reference: "Demo Calculation",
      calculation_version: "v1.0",
      created_at: new Date(),
    });

    await carbonCalculationAudit.create({
      plant_id: plant._id,
      date: forecastDate,
      input_generation_kwh: 1100,
      input_import_kwh: 100,
      input_export_kwh: 50,
      emission_factor_applied: 0.82,
      credit_price_applied: 1200,
      calculation_hash: "demo123hash",
      calculation_engine_version: "v1.0",
      created_at: new Date(),
    });

    // -----------------------------------
    // 1️⃣2️⃣ ESG Report (Draft)
    // -----------------------------------
    await ESGReports.create({
      organization_id: org._id,
      report_year: 2024,
      reporting_standard: "GRI",
      total_generation_kwh: 12000,
      total_avoided_emissions_tonnes: 10,
      average_carbon_intensity: 0.82,
      total_carbon_revenue: 1200000,
      total_energy_savings_currency: 100000,
      report_status: "DRAFT",
      generated_at: new Date(),
    });

    console.log("🎯 Intelligence + ESG Summary Seeded");

    // -----------------------------------
    // RBAC Bootstrap
    // -----------------------------------
    const permissions = [
      // PLANT
      ["PLANT", "VIEW"], ["PLANT", "CREATE"],["PLANT", "EDIT"],["PLANT", "DELETE"],
      // BATTERY
      ["BATTERY", "VIEW"],["BATTERY", "CONTROL"],
      // BILLING
      ["BILLING", "VIEW"],["BILLING", "EXPORT"],
      // ESG
      ["ESG", "VIEW"],["ESG", "EXPORT"],
      // USER
      ["USER", "CREATE"],["USER", "EDIT"],["USER", "DELETE"],
      // Dashboards
      ["GENERATION", "VIEW"],["CONSUMPTION", "VIEW"],["OPERATIONAL", "VIEW"],
    ];

    for (const [resource, action] of permissions) {
      await Permission.updateOne(
        { resource, action },
        { resource, action },
        { upsert: true }
      );
    }

    const roles = [
      { name: "SUPER_ADMIN", description: "Full system access", is_system_role: true },
      { name: "ENERGY_MANAGER", description: "Plant & energy management", is_system_role: true },
      { name: "ESG_AUDITOR", description: "Carbon & ESG reporting", is_system_role: true },
    ];

    const createdRoles = [];
    for (const role of roles) {
      const r = await Role.findOneAndUpdate(
        { organization_id: org._id, name: role.name },
        { ...role, organization_id: org._id },
        { upsert: true, new: true }
      );
      createdRoles.push(r);
    }

    // Role-Permission Mapping
    const allPermissions = await Permission.find({});
    const getPermission = (res, act) => allPermissions.find(p => p.resource === res && p.action === act);

    for (const role of createdRoles) {
      let allowed = [];
      if (role.name === "SUPER_ADMIN") allowed = allPermissions;
      if (role.name === "ENERGY_MANAGER") allowed = [getPermission("PLANT","VIEW"), getPermission("PLANT","EDIT"), getPermission("BATTERY","VIEW"), getPermission("BATTERY","CONTROL"), getPermission("BILLING","VIEW")];
      if (role.name === "ESG_AUDITOR") allowed = [getPermission("ESG","VIEW"), getPermission("ESG","EXPORT"), getPermission("BILLING","VIEW")];
      for (const perm of allowed) {
        if (!perm) continue;
        await RolePermission.updateOne(
          { role_id: role._id, permission_id: perm._id },
          { role_id: role._id, permission_id: perm._id },
          { upsert: true }
        );
      }
    }

    // Assign Super Admin
    const superAdminRole = await Role.findOne({ organization_id: org._id, name: "SUPER_ADMIN" });
    await UserRole.updateOne(
      { user_id: adminUser._id, role_id: superAdminRole._id },
      { user_id: adminUser._id, role_id: superAdminRole._id },
      { upsert: true }
    );

    console.log("✅ RBAC Bootstrap Completed");

    console.log("🎉 Full Demo Seed Completed Successfully");
    await mongoose.disconnect();
    process.exit(0);

  } catch (err) {
    console.error("❌ Seed Error:", err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seedFullDemo();