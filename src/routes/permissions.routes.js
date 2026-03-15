import { Router } from "express";
import { permissionController } from "../controllers/permission.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();
router.use(authenticate);

router.get("/", permissionController.getAll);

export default router;