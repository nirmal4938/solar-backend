import { Router } from "express";
import { roleController } from "../controllers/role.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requirePermission } from "../middleware/rbac.middleware.js";

const router = Router();
router.use(authenticate);

router.get("/", requirePermission("PLANT_VIEW"), roleController.getAll);
router.post("/", requirePermission("PLANT_VIEW"), roleController.createRole);
router.put("/:id", requirePermission("PLANT_VIEW"), roleController.updateRole);
router.delete("/:id", requirePermission("PLANT_VIEW"), roleController.deleteRole);
router.put("/:id/permissions", requirePermission("PLANT_VIEW"), roleController.updatePermissions);
router.get("/:id", requirePermission("PLANT_VIEW"), roleController.getRoleById);

export default router;