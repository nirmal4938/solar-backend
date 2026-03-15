// src/controllers/battery.controller.js
import { batteryService } from "../services/battery.service.js";

export const batteryController = {

async getAll(req, res) {
  try {
    const { plantId } = req.query; // get plant filter from query string
    const data = await batteryService.getAll(req.user, plantId);
    console.log("data", data)
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
},

  async getByPlant(req, res) {
    const data = await batteryService.getByPlant(
      req.user,
      req.params.plantId
    );
    res.json({ success: true, data });
  },

async getById(req, res) {
  try {
    const batteryDetails = await batteryService.getById(req.user, req.params.id);

    if (!batteryDetails) {
      return res.status(404).json({ success: false, message: "Battery not found" });
    }

    // ✅ Return enriched object directly, no array
    return res.json({
      success: true,
      ...batteryDetails // spreads battery, maintenance, aiMetrics
    });
  } catch (err) {
    console.error(`Error fetching battery ${req.params.id}:`, err);
    return res.status(500).json({ success: false, message: "Failed to fetch battery details" });
  }
},

async create(req, res, next) {
    try {
      const data = await batteryService.create(
        req.user,
        req.body
      );

      res.status(201).json({
        success: true,
        message: "Battery created successfully",
        data
      });

    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const data = await batteryService.update(
        req.user,
        req.params.id,
        req.body
      );

      res.json({
        success: true,
        message: "Battery updated successfully",
        data
      });

    } catch (err) {
      next(err);
    }
  },
  async softDelete(req, res) {
    await batteryService.softDelete(
      req.user,
      req.params.id
    );
    res.json({ success: true, message: "Battery deleted" });
  }
};