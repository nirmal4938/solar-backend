// =====================================================
// 💰 BILLING REPOSITORY
// Enterprise Class-Based Repository
// =====================================================

import BillingSummary from "../models/BillingSummary.js";

export class BillingRepository {

  /* =====================================================
     GET LATEST BILLING SUMMARY BY PLANT
  ===================================================== */
  async getLatestByPlant(plantId) {
    return BillingSummary.findOne({ plant_id: plantId })
      .sort({ billing_month: -1 })
      .lean();
  }

  /* =====================================================
     GET BATTERY FINANCIAL IMPACT
     (Aligned with DBML battery financial columns)
  ===================================================== */
  async getBatteryFinancialImpact(plantId) {
    const bill = await BillingSummary.findOne({ plant_id: plantId })
      .sort({ billing_month: -1 })
      .lean();

    if (!bill) return null;

    return {
      currency: bill.currency || "INR",

      battery_arbitrage_savings:
        bill.battery_arbitrage_savings || 0,

      demand_charge_savings:
        bill.demand_charge_savings || 0,

      battery_degradation_cost:
        bill.battery_degradation_cost || 0,

      adjusted_import_cost:
        bill.adjusted_import_cost || 0,

      adjusted_net_bill_amount:
        bill.adjusted_net_bill_amount || 0
    };
  }

  /* =====================================================
     GET BILLING HISTORY (OPTIONAL FUTURE USE)
  ===================================================== */
  async getBillingHistory(plantId, limit = 12) {
    return BillingSummary.find({ plant_id: plantId })
      .sort({ billing_month: -1 })
      .limit(limit)
      .lean();
  }
}