// =====================================================
// 🔋 BATTERY REPOSITORY
// Enterprise Class-Based Repository
// =====================================================

import mongoose from "mongoose";
import Battery from "../models/Batteries.js";
import MaintenanceLog from "../models/MaintenanceLog.js";
import AiKpiScore from "../models/AiKpiScore.js";
import CarbonImpactSummary from "../models/CarbonImpactSummary.js";
import ESGReports from "../models/ESGReports.js";
import BillingSummary from "../models/BillingSummary.js";
import Plant from "../models/Plant.js";
export class BatteryRepository {

  /* =====================================================
     FIND ALL BY ORGANIZATION (Plant Scoped)
  ===================================================== */
// repositories/batteryRepository.js

async findAllByOrganization(organizationId, plantId) {
  try {
    console.log("plantId-", plantId, "organizationId-", organizationId);

    // Build match condition
    const matchCondition = {  };
    
    if (plantId) {
      // Convert string to ObjectId
      matchCondition.plant_id =new mongoose.Types.ObjectId(plantId.trim());
    }

    return await Battery.aggregate([
      { $match: matchCondition },
      {
        $lookup: {
          from: "plants",
          localField: "plant_id",
          foreignField: "_id",
          as: "plant"
        }
      },
      { $unwind: { path: "$plant", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          name: 1,
          plant_id: 1,
          plant_name: "$plant.name",
          capacity_kwh: 1,
          usable_capacity_kwh: 1,
          max_charge_kw: 1,
          max_discharge_kw: 1,
          soc_percent: 1,
          health_pct: 1,
          round_trip_efficiency_pct: 1,
          depth_of_discharge_pct: 1,
          status: 1,
          commissioning_date: 1,
          created_at: 1,
        }
      }
    ]);
  } catch (error) {
    console.error("Error in findAllByOrganization:", error);
    throw new Error("Failed to fetch batteries: " + error.message);
  }
}

  async findByOrganization(organizationId) {
    // Batteries belong to plants, so join with plants collection
    return Battery.aggregate([
      {
        $lookup: {
          from: "plants",
          localField: "plant_id",
          foreignField: "_id",
          as: "plant"
        }
      },
      { $unwind: "$plant" },
      { $match: { "plant.organization_id": organizationId, is_deleted: false } },
      {
        $project: {
          name: 1,
          capacity_kwh: 1,
          max_charge_kw: 1,
          max_discharge_kw: 1,
          soc_percent: 1,
          plant_id: 1,
          created_at: 1
        }
      }
    ]);
  }

  /* =====================================================
     FIND BY PLANT
  ===================================================== */
  async findByPlant(plantId) {
    return Battery.find({
      plant_id: plantId,
      is_deleted: false
    }).lean();
  }

  /* =====================================================
     FIND BY ID
  ===================================================== */
  async findById(id) {
    return Battery.findOne({
      _id: id,
    });
  }

async findByIdWithDetails(id) {
  try {
    // 1️⃣ Fetch battery core
    const battery = await Battery.findOne({ _id: id }).lean();
    if (!battery) return null;

    // 1a️⃣ Fetch plant name
    const plant = await Plant.findOne({ _id: battery.plant_id })
      .select('name')
      .lean()
      .catch(() => null);

    // 2️⃣ Fetch maintenance logs (most recent first)
    const maintenance = await MaintenanceLog.find({ plant_id: battery.plant_id })
      .sort({ performed_at: -1 })
      .lean()
      .catch(() => []);

    // 3️⃣ Latest AI metrics
    const aiMetrics = await AiKpiScore.findOne({ plant_id: battery.plant_id })
      .sort({ date: -1 })
      .lean()
      .catch(() => null);

    // 4️⃣ Latest carbon impact
    const carbonImpact = await CarbonImpactSummary.findOne({ plant_id: battery.plant_id })
      .sort({ date: -1 })
      .lean()
      .catch(() => null);

    // 5️⃣ Latest ESG report
    const esgReport = await ESGReports.findOne({ organization_id: battery.organization_id })
      .sort({ report_year: -1 })
      .lean()
      .catch(() => null);

    // 6️⃣ Latest billing summary
    const billing = await BillingSummary.findOne({ plant_id: battery.plant_id })
      .sort({ billing_month: -1 })
      .lean()
      .catch(() => null);

    // 7️⃣ Construct enriched response
    return {
      battery: {
        id: battery._id.toString(),
        name: battery.name || "N/A",
        plantName: plant?.name || "N/A", // dynamically fetched plant name
        commissioningDate: battery.commissioning_date || null,
        status: battery.status || "UNKNOWN",
        type: battery.type || "Li-ion",
        location: battery.location || "N/A",
        totalCapacity: battery.capacity_kwh || 0,
        usableCapacity: battery.usable_capacity_kwh || 0,
        maxChargePower: battery.max_charge_kw || 0,
        maxDischargePower: battery.max_discharge_kw || 0,
        roundTripEfficiency: battery.round_trip_efficiency_pct || 0,
        depthOfDischarge: battery.depth_of_discharge_pct || 0,
        arbitrageSavings: billing?.battery_arbitrage_savings || 0,
        demandChargeSavings: billing?.demand_charge_savings || 0,
        degradationCost: billing?.battery_degradation_cost || 0,
        adjustedNetBillImpact: billing?.adjusted_net_bill_amount || 0,
        carbonImpactSummary: carbonImpact
          ? `${carbonImpact.avoided_emissions_kg || 0} kg CO2 saved`
          : "-",
        carbonCreditRevenue: carbonImpact?.carbon_credit_revenue || 0,
        treesEquivalent: carbonImpact?.trees_equivalent || 0,
        dieselOffset: carbonImpact?.diesel_offset_liters || 0,
        esgReports: esgReport?.report_status || "-",
        activeAlerts: 0 // placeholder
      },
      maintenance: maintenance.map((log) => ({
        id: log._id.toString(),
        issue: log.issue_description || "N/A",
        actionTaken: log.action_taken || "-",
        cost: log.cost || 0,
        performedAt: log.performed_at || null
      })),
      aiMetrics: aiMetrics
        ? {
            efficiencyScore: aiMetrics.battery_efficiency_score || 0,
            arbitrageScore: aiMetrics.arbitrage_optimization_score || 0,
            peakShavingScore: aiMetrics.peak_shaving_score || 0,
            healthScore: aiMetrics.battery_health_score || 0,
            overallScore: aiMetrics.overall_intelligence_score || 0
          }
        : null
    };
  } catch (err) {
    console.error(`findByIdWithDetails failed for batteryId=${id}`, err);
    throw new Error("Failed to fetch battery details");
  }
}

  /* =====================================================
     CREATE
  ===================================================== */
 async create(payload) {
    const battery = new Battery(payload);
    return battery.save();
  }


  /* =====================================================
     UPDATE
  ===================================================== */
  async update(id, payload) {
    return Battery.findOneAndUpdate(
      { _id: id },
      payload,
      { new: true }
    );
  }

  /* =====================================================
     SOFT DELETE
  ===================================================== */
  async softDelete(id) {
    return Battery.findByIdAndUpdate(
      id,
      {
        is_deleted: true,
        deleted_at: new Date()
      },
      { new: true }
    );
  }
}