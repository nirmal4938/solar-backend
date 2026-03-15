import { Router } from "express";
import { alertRuleController } from '../controllers/alertRuleController.js'
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();
router.use(authenticate);
router.get("/plant/:plantId", alertRuleController.getPlantRules);
router.get("/:ruleId", alertRuleController.getRule);

router.post("/", alertRuleController.create);
router.put("/:ruleId", alertRuleController.update);
router.delete("/:ruleId", alertRuleController.delete);

router.patch("/:ruleId/toggle", alertRuleController.toggle);
router.post("/:ruleId/clone", alertRuleController.clone);
router.post("/bulk-status", alertRuleController.bulkStatus);
router.post("/:ruleId/test", alertRuleController.test);

export default router;