import { generationService } from "../services/generationService.js";
export const generationController = {
async getDayData(req, res) {
  try {
    const { plant_id, date, tz } = req.query;

    if (!plant_id || !date || !tz) {
      return res.status(400).json({
        success: false,
        message: "Missing required query params"
      });
    }

    const result =
      await generationService.getDayDataWithKpi(
        plant_id,
        date,
        tz
      );

    res.json({
      success: true,
      data: result
    });

  } catch (err) {
    console.error("Generation API error:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
},
  async ingest(req, res) {
    await generationService.logGeneration(req.body);
    res.status(201).json({ success: true });
  },

  async backfillDay(req, res) {
  const { plant_id, date } = req.body;

  if (!plant_id || !date) {
    return res.status(400).json({
      success: false,
      message: "plant_id and date required"
    });
  }

  const result =
    await generationService.backfillFullDay(
      plant_id,
      date
    );

  res.json({
    success: true,
    message: "Full day generated",
    data: result
  });
}
};

