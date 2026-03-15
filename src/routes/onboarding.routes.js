import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import {
  getOnboardingStatus
} from "../controllers/onboarding.controller.js";

const router = Router();

router.get("/status", authenticate, getOnboardingStatus);

export default router;