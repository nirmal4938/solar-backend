// //realtime every 2 minutes cron telemetry realtimegenerator job
// import Plant from "../models/Plant.js";
// import Inverter from "../models/Inverter.js";
// import Battery from "../models/Batteries.js";
// import BatteryLog from '../models/BatteryLogSchema.js'
// import GenerationLog from "../models/GenerationLog.js";
// import ConsumptionLog from "../models/ConsumptionLog.js";
// import GridLog from "../models/GridLog.js";
// import WeatherLog from "../models/WeatherLog.js";
// import AlertRule from "../models/AlertRule.js";
// import Alert from "../models/Alert.js";

// import { getWeatherForPlant } from "../services/weather.service.js";
// import { AlertEngineService } 
//   from "../services/alertEngine/alertEngine.service.js";

// import * as repos from "../repositories/index.js"; 
// // pass all repos properly

// const alertEngine =
//   new AlertEngineService(repos);
// const SIM_INTERVAL_MINUTES =
//   parseInt(process.env.SIM_INTERVAL_MINUTES, 10) || 2;

// const GRID_VOLTAGE =
//   parseFloat(process.env.GRID_VOLTAGE) || 415;

// const GRID_FREQUENCY =
//   parseFloat(process.env.GRID_FREQUENCY) || 50;

// const INVERTER_EFFICIENCY =
//   parseFloat(process.env.INVERTER_EFFICIENCY) || 0.95;

// const MAX_DEGRADATION = 0.2;
// const YEARLY_DEGRADATION = 0.005;

// /* ------------------------------------------------------- */
// function evaluateExpression(expression, context) {
//   try {
//     const fn = new Function(
//       ...Object.keys(context),
//       `return ${expression}`
//     );
//     return Boolean(fn(...Object.values(context)));
//   } catch {
//     return false;
//   }
// }

// /* ------------------------------------------------------- */
// function applyDegradation(powerKw, installationDate) {
//   if (!installationDate) return powerKw;

//   const years =
//     (Date.now() - new Date(installationDate)) /
//     (1000 * 60 * 60 * 24 * 365);

//   const degradation =
//     Math.min(years * YEARLY_DEGRADATION, MAX_DEGRADATION);

//   return powerKw * (1 - degradation);
// }

// /* ------------------------------------------------------- */
// function injectFault(inverter) {
//   const rand = Math.random();

//   if (rand < 0.02) {
//     return {
//       isFault: true,
//       type: "INVERTER_FAILURE",
//       derateFactor: 0,
//       severity: "CRITICAL"
//     };
//   }

//   if (rand < 0.06) {
//     return {
//       isFault: true,
//       type: "THERMAL_DERATING",
//       derateFactor: 0.6,
//       severity: "MEDIUM"
//     };
//   }

//   return { isFault: false };
// }

// /* ------------------------------------------------------- */
// function applyGridLimit(exportKw, gridLimitKw) {
//   if (!gridLimitKw) return exportKw;
//   return Math.min(exportKw, gridLimitKw);
// }

// /* ======================================================= */
// export async function realtimeGeneratorJob() {
//   const timestamp = new Date();
//   const intervalHours = SIM_INTERVAL_MINUTES / 60;

//   const plants = await Plant.find({}).lean();
//   if (!plants?.length) return;

//   const generationBulk = [];
//   const consumptionBulk = [];
//   const gridBulk = [];
//   const weatherBulk = [];
//   const batteryBulk = [];
//   const alertInsertBulk = [];
//   const alertResolveIds = [];

//   for (const plant of plants) {
//     if (!plant?._id) continue;

//     /* ================= WEATHER ================= */
//     const weather = await getWeatherForPlant({
//       latitude: plant.latitude,
//       longitude: plant.longitude
//     });

//     const irradiance = weather.solarIrradiance;
//     const temperature = weather.temperature;

//     weatherBulk.push({
//       insertOne: {
//         document: {
//           plant_id: plant._id,
//           timestamp,
//           irradiance_wm2: irradiance,
//           temperature_c: temperature,
//           cloud_cover: weather.cloudCover
//         }
//       }
//     });

//     const inverters = await Inverter.find({
//       plant_id: plant._id
//     }).lean();

//     if (!inverters?.length) continue;

//     let totalGenerationKw = 0;

//     /* ================= GENERATION LOOP ================= */
//     for (const inverter of inverters) {
//       if (!inverter?.capacity_kw) continue;

//       const solarFactor = irradiance / 1000;

//       let powerKw =
//         inverter.status === "ON"
//           ? inverter.capacity_kw *
//             solarFactor *
//             INVERTER_EFFICIENCY
//           : 0;

//       powerKw = applyDegradation(
//         powerKw,
//         inverter.installation_date
//       );

//       const fault = injectFault(inverter);

//       if (fault.isFault) {
//         powerKw = powerKw * fault.derateFactor;
//       }

//       totalGenerationKw += powerKw;

//       generationBulk.push({
//         insertOne: {
//           document: {
//             plant_id: plant._id,
//             inverter_id: inverter._id,
//             timestamp,
//             power_kw: powerKw,
//             energy_kwh: powerKw * intervalHours,
//             voltage_v: GRID_VOLTAGE,
//             current_a:
//               powerKw > 0
//                 ? powerKw / (GRID_VOLTAGE / 1000)
//                 : 0,
//             frequency_hz: GRID_FREQUENCY,
//             temperature_c: temperature,
//             status: inverter.status
//           }
//         }
//       });

//       /* ================= ALERT LIFECYCLE ================= */
//       const existingAlert = await Alert.findOne({
//         plant_id: plant._id,
//         inverter_id: inverter._id,
//         alert_type: fault.type,
//         status: "ACTIVE"
//       });

//       if (fault.isFault) {
//         if (!existingAlert) {
//           alertInsertBulk.push({
//             insertOne: {
//               document: {
//                 plant_id: plant._id,
//                 inverter_id: inverter._id,
//                 alert_type: fault.type,
//                 severity: fault.severity,
//                 status: "ACTIVE",
//                 message: `Auto fault: ${fault.type}`,
//                 triggered_at: timestamp
//               }
//             }
//           });
//         }
//       } else {
//         if (existingAlert) {
//           alertResolveIds.push(existingAlert._id);
//         }
//       }
//     }

//     /* ================= LOAD ================= */
//     const loadKw =
//       plant.capacity_kw *
//       (0.5 + Math.random() * 0.3);

//     consumptionBulk.push({
//       insertOne: {
//         document: {
//           plant_id: plant._id,
//           timestamp,
//           load_kw: loadKw,
//           energy_kwh: loadKw * intervalHours,
//           voltage_v: GRID_VOLTAGE,
//           current_a:
//             loadKw / (GRID_VOLTAGE / 1000),
//           power_factor: 0.95
//         }
//       }
//     });

//     /* ================= BATTERY ENGINE ================= */
//     const batteries = await Battery.find({
//       plant_id: plant._id
//     });

//     let batteryChargeKw = 0;
//     let batteryDischargeKw = 0;

//     for (const battery of batteries) {
//       let soc = battery.soc_percent || 50;
//       const usableCapacity =
//         battery.usable_capacity_kwh ||
//         battery.capacity_kwh;

//       let status = "IDLE";
//       let chargeKw = 0;
//       let dischargeKw = 0;

//       const excessSolar =
//         totalGenerationKw - loadKw;

//       const deficit =
//         loadKw - totalGenerationKw;

//       if (excessSolar > 0 && soc < 95) {
//         chargeKw = Math.min(
//           excessSolar,
//           battery.max_charge_kw
//         );
//         status = "CHARGING";

//         const chargeKwh =
//           chargeKw * intervalHours;

//         soc +=
//           (chargeKwh / usableCapacity) *
//           100;
//       } else if (deficit > 0 && soc > 10) {
//         dischargeKw = Math.min(
//           deficit,
//           battery.max_discharge_kw
//         );
//         status = "DISCHARGING";

//         const dischargeKwh =
//           dischargeKw * intervalHours;

//         soc -=
//           (dischargeKwh / usableCapacity) *
//           100;
//       }

//       soc = Math.max(0, Math.min(100, soc));

//       batteryChargeKw += chargeKw;
//       batteryDischargeKw += dischargeKw;

//       battery.soc_percent = soc;
//       await battery.save();

//       batteryBulk.push({
//         insertOne: {
//           document: {
//             battery_id: battery._id,
//             plant_id: plant._id,
//             timestamp,
//             charge_kw: chargeKw,
//             discharge_kw: dischargeKw,
//             charge_kwh: chargeKw * intervalHours,
//             discharge_kwh: dischargeKw * intervalHours,
//             soc_percent: soc,
//             battery_temperature_c:
//               25 + Math.random() * 5,
//             cycle_count: 0,
//             status
//           }
//         }
//       });
//     }

//     /* ================= GRID FLOW ================= */
//     let netGeneration =
//       totalGenerationKw -
//       batteryChargeKw +
//       batteryDischargeKw;

//     let exportKw =
//       netGeneration > loadKw
//         ? netGeneration - loadKw
//         : 0;

//     exportKw = applyGridLimit(
//       exportKw,
//       plant.grid_limit_kw
//     );

//     const importKw =
//       loadKw > netGeneration
//         ? loadKw - netGeneration
//         : 0;

//     gridBulk.push({
//       insertOne: {
//         document: {
//           plant_id: plant._id,
//           timestamp,
//           import_kw: importKw,
//           export_kw: exportKw,
//           import_kwh: importKw * intervalHours,
//           export_kwh: exportKw * intervalHours
//         }
//       }
//     });

//     /* ================= RULE ENGINE ================= */
//     const rules = await AlertRule.find({
//       plant_id: plant._id,
//       is_active: true
//     }).lean();

//     for (const rule of rules) {
//       const context = {
//         power_kw: totalGenerationKw,
//         load_kw: loadKw,
//         irradiance_wm2: irradiance
//       };

//       const triggered = evaluateExpression(
//         rule.condition_expression,
//         context
//       );

//       if (!triggered) continue;

//       const existing = await Alert.findOne({
//         plant_id: plant._id,
//         rule_id: rule._id,
//         status: "ACTIVE"
//       });

//       if (!existing) {
//         alertInsertBulk.push({
//           insertOne: {
//             document: {
//               plant_id: plant._id,
//               rule_id: rule._id,
//               alert_type: rule.rule_name,
//               severity: rule.severity,
//               status: "ACTIVE",
//               message: `Rule triggered: ${rule.rule_name}`,
//               triggered_at: timestamp
//             }
//           }
//         });
//       }
//     }
//   }

//   /* ================= BULK WRITES ================= */
//   if (weatherBulk.length)
//     await WeatherLog.bulkWrite(weatherBulk);

//   if (generationBulk.length)
//     await GenerationLog.bulkWrite(generationBulk);

//   if (consumptionBulk.length)
//     await ConsumptionLog.bulkWrite(consumptionBulk);

//   if (batteryBulk.length)
//     await BatteryLog.bulkWrite(batteryBulk);

//   if (gridBulk.length)
//     await GridLog.bulkWrite(gridBulk);

//   if (alertInsertBulk.length)
//     await Alert.bulkWrite(alertInsertBulk);

//   if (alertResolveIds.length)
//     await Alert.updateMany(
//       { _id: { $in: alertResolveIds } },
//       {
//         $set: {
//           status: "RESOLVED",
//           resolved_at: timestamp
//         }
//       }
//     );
// }
// realtimeGenerator.job.js

import Plant from "../models/Plant.js";
import Inverter from "../models/Inverter.js";
import Battery from "../models/Batteries.js";
import BatteryLog from "../models/BatteryLogSchema.js";
import GenerationLog from "../models/GenerationLog.js";
import ConsumptionLog from "../models/ConsumptionLog.js";
import GridLog from "../models/GridLog.js";
import WeatherLog from "../models/WeatherLog.js";

import { getWeatherForPlant } from "../services/weather.service.js";
import { AlertEngineService } from "../services/alertEngine/alertEngine.service.js";
import { repositories } from "../repositories/index.js";

const alertEngine = new AlertEngineService(repositories);

const SIM_INTERVAL_MINUTES = parseInt(process.env.SIM_INTERVAL_MINUTES, 10) || 2;
const GRID_VOLTAGE = parseFloat(process.env.GRID_VOLTAGE) || 415;
const GRID_FREQUENCY = parseFloat(process.env.GRID_FREQUENCY) || 50;
const INVERTER_EFFICIENCY = parseFloat(process.env.INVERTER_EFFICIENCY) || 0.95;
const MAX_DEGRADATION = 0.2;
const YEARLY_DEGRADATION = 0.005;

// ----------------------
// ⚡ Fault Persistence Maps
// ----------------------

const inverterFaultMap = new Map();
const batteryAlertMap = new Map();
const plantAlertMap = new Map();

// ----------------------
// 🔧 Helpers
// ----------------------

function applyDegradation(powerKw, installationDate) {
  if (!installationDate) return powerKw;

  const years =
    (Date.now() - new Date(installationDate)) /
    (1000 * 60 * 60 * 24 * 365);

  const degradation = Math.min(
    years * YEARLY_DEGRADATION,
    MAX_DEGRADATION
  );

  return powerKw * (1 - degradation);
}

function applyGridLimit(exportKw, gridLimitKw) {
  if (!gridLimitKw) return exportKw;
  return Math.min(exportKw, gridLimitKw);
}

// ----------------------
// 🌟 Alert Injection
// ----------------------

function injectAlertValues(entity, entityType, context) {
  const now = Date.now();

  switch (entityType) {
    case "INVERTER":
      if (
        inverterFaultMap.has(entity._id) &&
        inverterFaultMap.get(entity._id) > now
      ) {
        entity.status = "FAULT";
        entity.power_kw = 0;
      } else if (Math.random() < 0.05) {
        inverterFaultMap.set(
          entity._id,
          now + 3 * SIM_INTERVAL_MINUTES * 60 * 1000
        );
        entity.status = "FAULT";
        entity.power_kw = 0;
      }

      if (Math.random() < 0.03)
        entity.temperature_c = 75 + Math.random() * 10;

      break;

    case "BATTERY":
      if (
        batteryAlertMap.has(entity._id) &&
        batteryAlertMap.get(entity._id) > now
      ) {
        entity.soc_percent = 15 + Math.random() * 4;
        entity.battery_temperature_c = 50 + Math.random() * 5;
      } else if (Math.random() < 0.02) {
        batteryAlertMap.set(
          entity._id,
          now + 3 * SIM_INTERVAL_MINUTES * 60 * 1000
        );

        entity.soc_percent = 15 + Math.random() * 4;
        entity.battery_temperature_c = 50 + Math.random() * 5;
      }

      break;

    case "PLANT":
      const plantState = plantAlertMap.get(entity._id) || {};
      const { zeroGenUntil, highImportUntil } = plantState;

      if (context.irradiance > 400 && now < (zeroGenUntil || 0)) {
        entity.power_kw = Math.random() * 4.9;
      } else if (context.irradiance > 400 && Math.random() < 0.03) {
        plantAlertMap.set(entity._id, {
          ...plantState,
          zeroGenUntil: now + 3 * SIM_INTERVAL_MINUTES * 60 * 1000
        });
        entity.power_kw = Math.random() * 4.9;
      }

      if (context.irradiance > 500 && now < (highImportUntil || 0)) {
        entity.import_kw = 50 + Math.random() * 20;
      } else if (context.irradiance > 500 && Math.random() < 0.02) {
        plantAlertMap.set(entity._id, {
          ...plantState,
          highImportUntil: now + 3 * SIM_INTERVAL_MINUTES * 60 * 1000
        });

        entity.import_kw = 50 + Math.random() * 20;
      }

      break;
  }
}

// ----------------------
// 🌞 MAIN GENERATOR
// ----------------------

export async function realtimeGeneratorJob() {

  const timestamp = new Date();
  const intervalHours = SIM_INTERVAL_MINUTES / 60;

  const plants = await Plant.find({}).lean();
  if (!plants?.length) return;

  const generationBulk = [];
  const consumptionBulk = [];
  const gridBulk = [];
  const weatherBulk = [];
  const batteryBulk = [];

  // ----------------------
  // ⚡ Runtime Context
  // ----------------------

  const runtimeContextMap = {
    PLANT: [],
    INVERTER: [],
    BATTERY: []
  };

  for (const plant of plants) {

    if (!plant?._id) continue;

    // WEATHER

    const weather = await getWeatherForPlant({
      latitude: plant.latitude,
      longitude: plant.longitude
    });

    const irradiance = weather.solarIrradiance;
    const temperature = weather.temperature;

    weatherBulk.push({
      insertOne: {
        document: {
          plant_id: plant._id,
          timestamp,
          irradiance_wm2: irradiance,
          temperature_c: temperature,
          cloud_cover: weather.cloudCover
        }
      }
    });

    // INVERTERS

    const inverters = await Inverter.find({
      plant_id: plant._id
    }).lean();

    let totalGenerationKw = 0;

    for (const inverter of inverters) {

      const solarFactor = irradiance / 1000;

      let basePowerKw =
        inverter.status === "ON"
          ? inverter.capacity_kw *
            solarFactor *
            INVERTER_EFFICIENCY
          : 0;

      basePowerKw = applyDegradation(
        basePowerKw,
        inverter.installation_date
      );

      let inverterTemperature =
        temperature + basePowerKw * 0.4 + Math.random() * 5;

      const alertInverter = {
        ...inverter,
        power_kw: basePowerKw,
        temperature_c: inverterTemperature
      };

      injectAlertValues(alertInverter, "INVERTER", {
        irradiance
      });

      const powerKw = alertInverter.power_kw ?? basePowerKw;

      totalGenerationKw += powerKw;

      generationBulk.push({
        insertOne: {
          document: {
            plant_id: plant._id,
            inverter_id: inverter._id,
            timestamp,
            power_kw: powerKw,
            energy_kwh: powerKw * intervalHours,
            voltage_v: GRID_VOLTAGE,
            current_a:
              powerKw > 0
                ? powerKw / (GRID_VOLTAGE / 1000)
                : 0,
            frequency_hz: GRID_FREQUENCY,
            temperature_c: inverterTemperature,
            status: alertInverter.status
          }
        }
      });

      // runtime context

      runtimeContextMap.INVERTER.push({
        _id: inverter._id,
        plant_id: plant._id,
        context: {
          power_kw: powerKw,
          irradiance_wm2: irradiance,
          temperature_c: inverterTemperature
        }
      });
    }

    // LOAD

    const loadKw =
      plant.capacity_kw *
      (0.6 + Math.random() * 0.6);

    consumptionBulk.push({
      insertOne: {
        document: {
          plant_id: plant._id,
          timestamp,
          load_kw: loadKw,
          energy_kwh: loadKw * intervalHours,
          voltage_v: GRID_VOLTAGE,
          current_a: loadKw / (GRID_VOLTAGE / 1000),
          power_factor: 0.95
        }
      }
    });

    runtimeContextMap.PLANT.push({
      _id: plant._id,
      organization_id: plant.organization_id,
      context: {
        power_kw: totalGenerationKw,
        load_kw: loadKw,
        irradiance_wm2: irradiance,
        temperature_c: temperature
      }
    });

    // BATTERIES

    const batteries = await Battery.find({
      plant_id: plant._id
    });

    for (const battery of batteries) {

      const alertBattery = {
        ...battery,
        soc_percent: battery.soc_percent,
        battery_temperature_c: 25 + Math.random() * 5
      };

      injectAlertValues(alertBattery, "BATTERY", {});

      runtimeContextMap.BATTERY.push({
        _id: battery._id,
        plant_id: plant._id,
        context: {
          soc_percent: alertBattery.soc_percent,
          battery_temperature_c:
            alertBattery.battery_temperature_c
        }
      });

      batteryBulk.push({
        insertOne: {
          document: {
            battery_id: battery._id,
            plant_id: plant._id,
            timestamp,
            soc_percent: alertBattery.soc_percent,
            battery_temperature_c:
              alertBattery.battery_temperature_c
          }
        }
      });
    }

    // GRID

    let importKw = Math.random() * 20;
    let exportKw = Math.random() * 20;

    gridBulk.push({
      insertOne: {
        document: {
          plant_id: plant._id,
          timestamp,
          import_kw: importKw,
          export_kw: exportKw,
          import_kwh: importKw * intervalHours,
          export_kwh: exportKw * intervalHours
        }
      }
    });
  }

  // ----------------------
  // ALERT ENGINE FIRST
  // ----------------------

  await alertEngine.evaluateRealtimeContext(
    runtimeContextMap,
    timestamp
  );

  // ----------------------
  // PERSIST LOGS
  // ----------------------

  if (weatherBulk.length)
    await WeatherLog.bulkWrite(weatherBulk);

  if (generationBulk.length)
    await GenerationLog.bulkWrite(generationBulk);

  if (consumptionBulk.length)
    await ConsumptionLog.bulkWrite(consumptionBulk);

  if (batteryBulk.length)
    await BatteryLog.bulkWrite(batteryBulk);

  if (gridBulk.length)
    await GridLog.bulkWrite(gridBulk);
}