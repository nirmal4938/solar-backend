import express from "express";
import batteryIntelligenceController from "../controllers/batteryIntelligence.controller.js";

const router = express.Router();

// GET /
router.get("/", batteryIntelligenceController.getBatteryIntelligence);

export default router;