import BatteryLog from "../models/BatteryLogSchema.js";
import dayjs from "dayjs";

export class BatteryLogRepository {

  async getLatestLog(batteryId) {
    const log = await BatteryLog.findOne({ battery_id: batteryId })
      .sort({ timestamp: -1 });

    if (!log) return null;

    return {
      timestamp: log.timestamp,
      soc_percent: log.soc_percent,
      health_pct: log.health_pct,
      status: log.status,
      charge_kw: log.charge_kw,
      discharge_kw: log.discharge_kw,
      battery_temperature_c: log.battery_temperature_c,
      cycle_count: log.cycle_count
    };
  }

  async get24HTrend(batteryId) {
    const since = dayjs().subtract(24, "hour").toDate();

    const logs = await BatteryLog.find({
      battery_id: batteryId,
      timestamp: { $gte: since }
    }).sort({ timestamp: 1 });

    return {
      range: "24H",
      interval: "1H",
      data_points: logs.length,
      soc: logs.map(l => l.soc_percent),
      charge_kw: logs.map(l => l.charge_kw),
      discharge_kw: logs.map(l => l.discharge_kw)
    };
  }
}