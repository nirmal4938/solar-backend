import { permissionService } from "../services/permission.service.js";

export class PermissionController {

  // --------------------------------------------------
  // GET ALL PERMISSIONS
  // GET /permissions
  // --------------------------------------------------
  async getAll(req, res) {
    try {
      const permissions = await permissionService.getAllPermissions();

      return res.status(200).json({
        success: true,
        count: permissions.length,
        data: permissions
      });

    } catch (error) {
      console.error("Get Permissions Error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch permissions",
        error: error.message
      });
    }
  }

}

export const permissionController = new PermissionController();