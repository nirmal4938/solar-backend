// src/services/dailySummaryService.js
import { GenerationRepository } from "../repositories/generationRepo.js";
import { DailySummaryRepository } from "../repositories/dailySummaryRepo.js";

export const dailySummaryService = {
  async generateForDay(plantId, date) {
    const start = new Date(`${date}T00:00:00`);
    const end = new Date(`${date}T23:59:59`);

    const logs = await GenerationRepository.findForAggregation(
      plantId,
      start,
      end
    );

    if (!logs.length) return null;

    const totalEnergy = logs.reduce((s, l) => s + (l.energy_kwh || 0), 0);
    const peakPower = Math.max(...logs.map(l => l.power_kw || 0));
    const avgPower = totalEnergy / logs.length;

    const summary = {
      plant_id: plantId,
      date: new Date(date),
      total_energy_kwh: totalEnergy,
      peak_power_kw: peakPower,
      avg_power_kw: avgPower,
      availability_pct: 100
    };

    return DailySummaryRepository.upsert(summary);
  }
};