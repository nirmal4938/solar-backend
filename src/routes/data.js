import express from "express";
import Generation from "../src/models/Generation.js";

const router = express.Router();

/**
 * GET /api/latest
 * Query Params:
 *  - plant_id (required)
 *  - date (optional, YYYY-MM-DD)
 *  - limit (optional, default 48)
 *  - order (asc | desc)
 */

router.get("/latest", async (req, res) => {
  try {
    const {
      plant_id,
      date,
      limit = 48,
      order = "asc"
    } = req.query;

    if (!plant_id) {
      return res.status(400).json({
        success: false,
        message: "plant_id is required"
      });
    }

    const query = { plant_id };

    // ✅ Day-wise filter
    if (date) {
      const start = new Date(`${date}T00:00:00.000Z`);
      const end = new Date(`${date}T23:59:59.999Z`);
      query.timestamp = { $gte: start, $lte: end };
    }

    const sortOrder = order === "desc" ? -1 : 1;

    let data = await Generation.find(query)
      .sort({ timestamp: sortOrder })
      .limit(Number(limit))
      .lean();

    // If desc → reverse to maintain curve order
    if (order === "desc") data.reverse();

    return res.status(200).json({
      success: true,
      count: data.length,
      data
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

export default router;