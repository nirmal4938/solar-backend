import { plantService } from "../services/plant.service.js";

const handleResponse = (res, promise, successCode = 200) => {
  promise
    .then((data) => res.status(successCode).json({ success: true, data }))
    .catch((err) => {
      console.error("PlantController Error:", err);
      res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal Server Error"
      });
    });
};

export class PlantController {

  // configurtion
  getPlantConfiguration(req, res) {
    const { id } = req.params;
    handleResponse(res, plantService.getPlantConfiguration(id, req.user));
  }

  createPlantConfiguration(req, res) {
    const { id } = req.params;
    handleResponse(res, plantService.createPlantConfiguration(id, req.body, req.user), 201);
  }

  updatePlantConfiguration(req, res) {
    const { id } = req.params;
    handleResponse(res, plantService.updatePlantConfiguration(id, req.body, req.user));
  }
  /* ================= BASIC CRUD ================= */

  getAll = (req, res) =>
    handleResponse(res, plantService.getAllPlants(req.user));

  getById=  async (req, res) => {
    try {
      const plantId = req.params.id;
      const user = req.user; // injected by auth middleware
      const date = req.query.date ? new Date(req.query.date) : new Date();

      const data = await plantService.getPlantByIdWithSolarTrendAndDeviation(plantId, user, date);

      // Also fetch KPIs, infrastructure, environmental impact, system health
      const [invertersCount, batteriesCount] = await Promise.all([
        plantService.getInverterCount(plantId),
        plantService.getBatteryCount(plantId)
      ]);

      const aiScore = await plantService.getAiKpiScore(plantId, date);
      const carbonImpact = await plantService.getCarbonImpactSummary(plantId, date);
      const performanceMetrics = await plantService.getPerformanceMetrics(plantId, date);
      const activeAlertsCount = await plantService.getActiveAlertsCount(plantId);

      res.status(200).json({
        success: true,
        data: {
          ...data,
          inverter_count: invertersCount,
          battery_count: batteriesCount,
          energy_efficiency_score: aiScore?.energy_efficiency_score || null,
          reliability_score: aiScore?.reliability_score || null,
          anomaly_score: aiScore?.anomaly_score || null,
          overall_intelligence_score: aiScore?.overall_intelligence_score || null,
          avoided_emissions_kg: carbonImpact?.avoided_emissions_kg || 0,
          trees_equivalent: carbonImpact?.trees_equivalent || 0,
          performance_ratio: performanceMetrics?.performance_ratio || null,
          active_alerts_count: activeAlertsCount || 0,
        }
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: err.message });
    }
  }
  createPlant = (req, res) =>
    handleResponse(res, plantService.createPlant(req.body, req.user), 201);

  updatePlant = (req, res) =>
    handleResponse(res, plantService.updatePlant(req.params.id, req.body, req.user));

  deletePlant = (req, res) =>
    handleResponse(res, plantService.deletePlant(req.params.id, req.user));

  /* ================= DASHBOARD ================= */

  getOverview = (req, res) =>
    handleResponse(res, plantService.getOverview(req.params.id, req.user));

  getKpi = (req, res) =>
    handleResponse(res, plantService.getKpi(req.params.id, req.user));

  getSummary = (req, res) =>
    handleResponse(
      res,
      plantService.getSummary(req.params.id, req.query, req.user)
    );

  exportReport = (req, res) =>
    handleResponse(
      res,
      plantService.exportReport(req.params.id, req.query, req.user)
    );

  /* ================= LIVE ================= */

  getLiveStatus = (req, res) =>
    handleResponse(res, plantService.getLiveStatus(req.params.id, req.user));

  getLiveAlertCount = (req, res) =>
    handleResponse(res, plantService.getLiveAlertCount(req.params.id, req.user));

  getAlertStats = (req, res) =>
    handleResponse(res, plantService.getAlertStats(req.params.id, req.user));

  /* ================= ASSETS ================= */

  getAssets = (req, res) =>
    handleResponse(res, plantService.getAssets(req.params.id, req.user));

  getAssetHealth = (req, res) =>
    handleResponse(res, plantService.getAssetHealth(req.params.id, req.user));

  /* ================= TIMESERIES ================= */

  getGenerationTrend = (req, res) =>
    handleResponse(
      res,
      plantService.getGenerationTrend(req.params.id, req.query, req.user)
    );

  getConsumptionTrend = (req, res) =>
    handleResponse(
      res,
      plantService.getConsumptionTrend(req.params.id, req.query, req.user)
    );

  getGridTrend = (req, res) =>
    handleResponse(
      res,
      plantService.getGridTrend(req.params.id, req.query, req.user)
    );

  getUnifiedTimeseries = (req, res) =>
    handleResponse(
      res,
      plantService.getUnifiedTimeseries(req.params.id, req.query, req.user)
    );

  /* ================= BILLING ================= */

  getTariff = (req, res) =>
    handleResponse(res, plantService.getTariff(req.params.id, req.user));

  updateTariff = (req, res) =>
    handleResponse(
      res,
      plantService.updateTariff(req.params.id, req.body, req.user)
    );

  getBillingSummary = (req, res) =>
    handleResponse(
      res,
      plantService.getBillingSummary(req.params.id, req.query, req.user)
    );

  getBillingForecast = (req, res) =>
    handleResponse(
      res,
      plantService.getBillingForecast(req.params.id, req.user)
    );

  /* ================= ESG ================= */

  getCarbonImpact = (req, res) =>
    handleResponse(
      res,
      plantService.getCarbonImpact(req.params.id, req.query, req.user)
    );

  getCarbonIntensity = (req, res) =>
    handleResponse(
      res,
      plantService.getCarbonIntensity(req.params.id, req.query, req.user)
    );

  getEsgSummary = (req, res) =>
    handleResponse(res, plantService.getEsgSummary(req.params.id, req.user));

  /* ================= AI ================= */

  getForecast = (req, res) =>
    handleResponse(
      res,
      plantService.getForecast(req.params.id, req.query, req.user)
    );

  getForecastDeviation = (req, res) =>
    handleResponse(
      res,
      plantService.getForecastDeviation(req.params.id, req.query, req.user)
    );

  getAiScore = (req, res) =>
    handleResponse(
      res,
      plantService.getAiScore(req.params.id, req.query, req.user)
    );

  /* ================= MAINTENANCE ================= */

  getMaintenanceHistory = (req, res) =>
    handleResponse(
      res,
      plantService.getMaintenanceHistory(req.params.id, req.user)
    );

  getMaintenanceCost = (req, res) =>
    handleResponse(
      res,
      plantService.getMaintenanceCost(req.params.id, req.user)
    );

  /* ================= AUDIT ================= */

  getAuditLogs = (req, res) =>
    handleResponse(
      res,
      plantService.getAuditLogs(req.params.id, req.query, req.user)
    );
}

export const plantController = new PlantController();