import { Router } from "express";
import { consumptionController } from "../controllers/consumption.controller.js";

const router = Router();

router.get("/", consumptionController.getDayData);
router.post("/", consumptionController.ingest); // optional, if you want manual ingestion
router.post("/backfill-day", consumptionController.backfillDay); // optional backfill

export default router;