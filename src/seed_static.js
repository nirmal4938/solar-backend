// seed_static.js
import mongoose from "mongoose";

// Core Models
import Organization from "./models/Organization.js";
import User from "./models/User.js";
import Plant from "./models/Plant.js";
import Inverter from "./models/Inverter.js";
import AlertRule from "./models/AlertRule.js";
import TariffConfig from "./models/TariffConfig.js";
import Battery from "./models/Batteries.js";

// ESG Models
import CarbonFactor from "./models/CarbonFactor.js";
import CarbonCreditMarket from "./models/CarbonCreditMarket.js";
import EnvironmentalEquivalencyFactor from "./models/EnvironmentalEquivalencyFactors.js";
import bcrypt from "bcryptjs";
import { ALERT_RULE_TEMPLATES } from "./seeder/config/alertRuleTemplates.js";
const MONGO_URI =
  "mongodb+srv://nirmal_mongo_db:lIVAxqEqVue786eP@lms.hgumitz.mongodb.net/solar-db?retryWrites=true&w=majority";

const ORG_PLAN_CONFIG = {
BASIC: { max_plants: 1, max_users: 3 },
PRO: { max_plants: 5, max_users: 20 },
ENTERPRISE: { max_plants: 999, max_users: 999 },
};
async function seedStaticData() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // -----------------------------------
    // Clear Collections (Order Safe)
    // -----------------------------------
    await Inverter.deleteMany({});
    await Battery.deleteMany({});
    await AlertRule.deleteMany({});
    await TariffConfig.deleteMany({});
    await Plant.deleteMany({});
    await User.deleteMany({});
    await Organization.deleteMany({});

    // ESG Reference Data
    await CarbonFactor.deleteMany({});
    await CarbonCreditMarket.deleteMany({});
    await EnvironmentalEquivalencyFactor.deleteMany({});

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

await User.create({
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
// 🔋 Battery (Energy Storage System)
// -----------------------------------
const battery = await Battery.create({
  plant_id: plant._id,
  name: "Main Lithium BESS",

  capacity_kwh: 500,              // 500 kWh total capacity
  usable_capacity_kwh: 450,       // 90% usable
  max_charge_kw: 250,
  max_discharge_kw: 250,

  round_trip_efficiency_pct: 92,
  depth_of_discharge_pct: 90,

  soc_percent: 50,                // initial 50% state of charge
  health_pct: 100,                // new battery

  status: "IDLE",
  commissioning_date: new Date("2024-01-15"),
});

console.log("🔋 Battery Created");

    // -----------------------------------
    // 4️⃣ Inverters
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
    // 5️⃣ Alert Rules
    // -----------------------------------
 const adminUser = await User.findOne({ email: "admin@solardemo.com" });

const preparedRules = ALERT_RULE_TEMPLATES.map(template => ({
  ...template,
  organization_id: org._id,
  plant_id: plant._id,
  created_by: adminUser._id,
  is_active: true
}));

await AlertRule.insertMany(preparedRules);

    console.log("🚨 Alert Rules Created");

    // -----------------------------------
    // 6️⃣ Tariff Config
    // -----------------------------------
    await TariffConfig.create({
      plant_id: plant._id,
      import_rate_per_kwh: 7,
      export_rate_per_kwh: 5,
      currency: "INR",
      effective_from: new Date(),
    });

    console.log("💰 Tariff Config Created");

    // ===================================
    // 🔥 ESG REFERENCE SEEDING
    // ===================================

    // -----------------------------------
    // 7️⃣ Carbon Factors (Dynamic Region Based)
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

    console.log("🌍 Carbon Factor Seeded");

    // -----------------------------------
    // 8️⃣ Carbon Credit Market Prices
    // -----------------------------------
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

    console.log("💰 Carbon Credit Market Seeded");

    // -----------------------------------
    // 9️⃣ Environmental Equivalency Factors
    // -----------------------------------
    await EnvironmentalEquivalencyFactor.insertMany([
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

    console.log("🌳 Environmental Equivalency Factors Seeded");

    // -----------------------------------
    // Final Verification
    // -----------------------------------
    const inverterCount = await Inverter.countDocuments();
    const carbonFactorCount = await CarbonFactor.countDocuments();

    console.log("📊 Total Inverters:", inverterCount);
    console.log("🌍 Carbon Factors:", carbonFactorCount);

    console.log("✅ Complete Static + ESG Seed Completed Successfully");

    await mongoose.disconnect();
    process.exit(0);

  } catch (err) {
    console.error("❌ Seed Error:", err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seedStaticData();