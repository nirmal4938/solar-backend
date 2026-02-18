import { Router } from "express";
import { generationController } from "../controllers/generationController.js";

const router = Router();

router.get("/", generationController.getDayData);
router.post("/", generationController.ingest);
router.post(
  "/backfill-day",
  generationController.backfillDay
);

export default router;