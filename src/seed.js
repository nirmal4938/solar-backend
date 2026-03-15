// seed.js
import mongoose from "mongoose";
import { faker } from "@faker-js/faker";

// Models
import Organization from "./models/Organization.js";
import User from "./models/User.js";
import Plant from "./models/Plant.js";
import Inverter from "./models/Inverter.js";
import GenerationLog from "./models/GenerationLog.js";
import ConsumptionLog from "./models/ConsumptionLog.js";
import GridLog from "./models/GridLog.js";
import WeatherLog from "./models/WeatherLog.js";
import DailyEnergySummary from "./models/DailyEnergySummary.js";
import PerformanceMetric from "./models/PerformanceMetrics.js";
import TariffConfig from "./models/TariffConfig.js";
import BillingSummary from "./models/BillingSummary.js";
import AlertRule from "./models/AlertRule.js";
import Alert from "./models/Alert.js";
import MaintenanceLog from "./models/MaintenanceLog.js";

const MONGO_URI = "mongodb+srv://nirmal_mongo_db:lIVAxqEqVue786eP@lms.hgumitz.mongodb.net/solar-db?retryWrites=true&w=majority";

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log("✅ Connected to MongoDB");

  // --- Clean all collections ---
  await Promise.all([
    Organization.deleteMany(),
    User.deleteMany(),
    Plant.deleteMany(),
    Inverter.deleteMany(),
    GenerationLog.deleteMany(),
    ConsumptionLog.deleteMany(),
    GridLog.deleteMany(),
    WeatherLog.deleteMany(),
    DailyEnergySummary.deleteMany(),
    PerformanceMetric.deleteMany(),
    TariffConfig.deleteMany(),
    BillingSummary.deleteMany(),
    AlertRule.deleteMany(),
    Alert.deleteMany(),
    MaintenanceLog.deleteMany()
  ]);
  console.log("🧹 Collections cleared");

  // --- Organizations ---
  const orgs = [];
  for (let i = 0; i < 2; i++) {
    orgs.push(await Organization.create({
      name: faker.company.name(),
      email: faker.internet.email()
    }));
  }

  // --- Users ---
  const users = [];
  for (const org of orgs) {
    users.push(await User.create({
      organization_id: org._id,
      name: faker.person.fullName(),
      email: faker.internet.email(),
      role: "ADMIN",
      password_hash: "demo123"
    }));
  }

  // --- Plants ---
  const plants = [];
  for (const org of orgs) {
    for (let i = 0; i < 2; i++) {
      plants.push(await Plant.create({
        organization_id: org._id,
        name: `${org.name} Plant ${i+1}`,
        capacity_kw: faker.number.float({ min: 50, max: 500 }),
        location: faker.location.streetAddress(),
        latitude: faker.location.latitude(),
        longitude: faker.location.longitude(),
        commissioning_date: faker.date.past(),
        plant_type: faker.helpers.arrayElement(["RESIDENTIAL","INDUSTRIAL","UTILITY"])
      }));
    }
  }

  // --- Inverters ---
  const inverters = [];
  for (const plant of plants) {
    for (let i = 0; i < 3; i++) {
      inverters.push(await Inverter.create({
        plant_id: plant._id,
        name: `Inverter-${i+1}`,
        capacity_kw: faker.number.float({ min: 5, max: 50 }),
        status: faker.helpers.arrayElement(["ON","OFF","FAULT"]),
        serial_number: faker.string.uuid()
      }));
    }
  }

  // --- Telemetry Logs (Generation, Consumption, Grid, Weather) ---
  const today = new Date();
  today.setHours(0,0,0,0);
  const intervals = 24; // hourly logs

  const generationLogs = [];
  const consumptionLogs = [];
  const gridLogs = [];
  const weatherLogs = [];

  for (const plant of plants) {
    for (let h = 0; h < intervals; h++) {
      const timestamp = new Date(today.getTime() + h*60*60*1000);

      // Generation per inverter
      const genSum = inverters
        .filter(inv => inv.plant_id.equals(plant._id))
        .reduce((sum, inv) => {
          const power = faker.number.float({ min: 0, max: inv.capacity_kw });
          generationLogs.push({
            plant_id: plant._id,
            inverter_id: inv._id,
            timestamp,
            power_kw: power,
            energy_kwh: power,
            voltage_v: 400 + Math.random()*20,
            current_a: Math.random()*50,
            frequency_hz: 50,
            temperature_c: 25 + Math.random()*10,
            status: inv.status === "ON" ? "GENERATING" : "IDLE"
          });
          return sum + power;
        }, 0);

      // Consumption
      const load_kw = faker.number.float({ min: 10, max: genSum + 50 });
      consumptionLogs.push({
        plant_id: plant._id,
        timestamp,
        load_kw,
        energy_kwh: load_kw,
        voltage_v: 415 + Math.random()*10,
        current_a: Math.random()*60,
        power_factor: faker.number.float({ min: 0.8, max: 1.0 })
      });

      // Grid
      gridLogs.push({
        plant_id: plant._id,
        timestamp,
        import_kw: load_kw > genSum ? load_kw - genSum : 0,
        export_kw: genSum > load_kw ? genSum - load_kw : 0,
        import_kwh: load_kw > genSum ? load_kw - genSum : 0,
        export_kwh: genSum > load_kw ? genSum - load_kw : 0
      });

      // Weather
      weatherLogs.push({
        plant_id: plant._id,
        timestamp,
        irradiance_wm2: faker.number.int({ min: 0, max: 1000 }),
        temperature_c: faker.number.int({ min: 10, max: 35 }),
        wind_speed_ms: faker.number.float({ min: 0, max: 15 })
      });
    }
  }

  await GenerationLog.insertMany(generationLogs);
  await ConsumptionLog.insertMany(consumptionLogs);
  await GridLog.insertMany(gridLogs);
  await WeatherLog.insertMany(weatherLogs);
  console.log("📊 Telemetry logs seeded");

  // --- Daily Summary, Performance, Tariffs, Billing ---
  for (const plant of plants) {
    const plantGenLogs = generationLogs.filter(g => g.plant_id.equals(plant._id));
    const plantConsLogs = consumptionLogs.filter(c => c.plant_id.equals(plant._id));
    const plantGridLogs = gridLogs.filter(g => g.plant_id.equals(plant._id));

    const total_gen = plantGenLogs.reduce((sum,g)=> sum+g.energy_kwh, 0);
    const total_cons = plantConsLogs.reduce((sum,c)=> sum+c.energy_kwh, 0);

    await DailyEnergySummary.create({
      plant_id: plant._id,
      date: today,
      total_generation_kwh: total_gen,
      peak_generation_kw: Math.max(...plantGenLogs.map(g=>g.power_kw)),
      total_consumption_kwh: total_cons,
      peak_load_kw: Math.max(...plantConsLogs.map(c=>c.load_kw)),
      total_import_kwh: plantGridLogs.reduce((sum,g)=>sum+g.import_kwh,0),
      total_export_kwh: plantGridLogs.reduce((sum,g)=>sum+g.export_kwh,0),
      self_consumption_pct: total_gen > 0 ? ((total_gen - plantGridLogs.reduce((sum,g)=>sum+g.export_kwh,0))/total_gen)*100 : 0,
      grid_dependency_pct: total_cons > 0 ? ((plantGridLogs.reduce((sum,g)=>sum+g.import_kwh,0))/total_cons)*100 : 0,
      net_energy_balance_kwh: total_gen - total_cons,
      availability_pct: 95
    });

    await PerformanceMetric.create({
      plant_id: plant._id,
      date: today,
      performance_ratio: faker.number.float({ min: 80, max: 120 }),
      specific_yield: faker.number.float({ min: 3, max: 6 }),
      load_factor: faker.number.float({ min: 0.5, max: 1 }),
      co2_saved_tonnes: faker.number.float({ min: 0, max: 10 })
    });

    await TariffConfig.create({
      plant_id: plant._id,
      import_rate_per_kwh: 7,
      export_rate_per_kwh: 5,
      currency: "INR",
      effective_from: today
    });

    await BillingSummary.create({
      plant_id: plant._id,
      billing_month: today,
      total_import_kwh: 10,
      total_export_kwh: 5,
      import_cost: 70,
      export_credit: 25,
      net_bill_amount: 45
    });
  }

  // --- Alerts & Maintenance (Safe for multiple plants & inverters) ---
// --- Alerts & Maintenance (Safe) ---
for (const plant of plants) {
  const plantInverters = inverters.filter(inv => inv.plant_id.equals(plant._id));

  // Create rules
  const highLoadRule = await AlertRule.create({
    plant_id: plant._id,
    rule_name: "High Consumption",
    condition_expression: "load_kw>50",
    severity: "HIGH",
    is_active: true
  });

  const inverterFaultRule = await AlertRule.create({
    plant_id: plant._id,
    rule_name: "Inverter Fault",
    condition_expression: "status==='FAULT'",
    severity: "MEDIUM",
    is_active: true
  });

  // Plant-level alert: add a random small offset to timestamp to avoid duplicates
  await Alert.create({
    plant_id: plant._id,
    inverter_id: null,
    rule_id: highLoadRule._id,
    alert_type: "High Load",
    severity: "HIGH",
    status: "ACTIVE",
    message: "Plant-wide consumption exceeded threshold",
    triggered_at: new Date(today.getTime() + Math.floor(Math.random()*1000)) // offset by 0-1 sec
  });

  // Inverter-level alerts
  for (const inv of plantInverters) {
    if (inv.status !== "OFF") {
      await Alert.create({
        plant_id: plant._id,
        inverter_id: inv._id,
        rule_id: inverterFaultRule._id,
        alert_type: "Inverter Status",
        severity: inv.status === "FAULT" ? "HIGH" : "MEDIUM",
        status: "ACTIVE",
        message: `Inverter ${inv.name} is ${inv.status}`,
        triggered_at: new Date(today.getTime() + Math.floor(Math.random()*1000)) // offset
      });
    }
  }

  // Maintenance for each inverter
  for (const inv of plantInverters) {
    await MaintenanceLog.create({
      plant_id: plant._id,
      inverter_id: inv._id,
      issue_description: "Routine Check",
      action_taken: "Cleaned panels and checked connections",
      cost: faker.number.float({ min: 50, max: 500 }),
      performed_at: today,
      created_at: today
    });
  }
}

  console.log("⚡ Alerts & Maintenance seeded successfully");
  console.log("✅ All seed data created successfully!");

  await mongoose.disconnect();
}

seed().catch(err => {
  console.error(err);
  mongoose.disconnect();
});