import { Router } from "express";
import { userController } from "../controllers/user.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requirePermission } from "../middleware/rbac.middleware.js";

const router = Router();

router.use(authenticate);

// List users
router.get("/", requirePermission("PLANT_VIEW"), userController.getAll);

// Get single user
router.get("/:id", requirePermission("PLANT_VIEW"), userController.getById);

// Create user
router.post("/", requirePermission("USER_CREATE"), userController.createUser);

// Update user
router.put("/:id", requirePermission("USER_UPDATE"), userController.updateUser);

// Delete user (soft)
router.delete("/:id", requirePermission("USER_DELETE"), userController.deleteUser);

// User audit activity
// router.get("/:id/audit", requirePermission("USER_VIEW"), userController.getUserAudit);

export default router;