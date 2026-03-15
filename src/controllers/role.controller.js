import { roleService } from "../services/role.service.js";

export class RoleController {

  // --------------------------------------------------
  // GET ALL ROLES
  // GET /roles
  // --------------------------------------------------
  async getAll(req, res) {
    try {
      const roles = await roleService.getAllRoles(req.user);

      return res.status(200).json({
        success: true,
        count: roles.length,
        data: roles
      });

    } catch (error) {
      console.error("Get Roles Error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch roles",
        error: error.message
      });
    }
  }


  // --------------------------------------------------
// GET ROLE BY ID
// GET /roles/:id
// --------------------------------------------------
async getRoleById(req, res) {
  try {
    const { id } = req.params;

    const role = await roleService.getRoleById(id, req.user);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: role
    });

  } catch (error) {
    console.error("Get Role By ID Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch role",
      error: error.message
    });
  }
}

  // --------------------------------------------------
  // CREATE ROLE
  // POST /roles
  // --------------------------------------------------
  async createRole(req, res) {
    try {
      const { name, description } = req.body;

      if (!name) {
        return res.status(400).json({
          success: false,
          message: "Role name is required"
        });
      }

      const role = await roleService.createRole(
        { name, description },
        req.user
      );

      return res.status(201).json({
        success: true,
        message: "Role created successfully",
        data: role
      });

    } catch (error) {
      console.error("Create Role Error:", error);
      return res.status(400).json({
        success: false,
        message: "Failed to create role",
        error: error.message
      });
    }
  }

  // --------------------------------------------------
  // UPDATE ROLE
  // PUT /roles/:id
  // --------------------------------------------------
  async updateRole(req, res) {
    try {
      const { id } = req.params;

      const updatedRole = await roleService.updateRole(
        id,
        req.body,
        req.user
      );

      if (!updatedRole) {
        return res.status(404).json({
          success: false,
          message: "Role not found"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Role updated successfully",
        data: updatedRole
      });

    } catch (error) {
      console.error("Update Role Error:", error);
      return res.status(400).json({
        success: false,
        message: "Failed to update role",
        error: error.message
      });
    }
  }

  // --------------------------------------------------
  // DELETE ROLE
  // DELETE /roles/:id
  // --------------------------------------------------
  async deleteRole(req, res) {
    try {
      const { id } = req.params;

      const deleted = await roleService.deleteRole(id, req.user);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: "Role not found"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Role deleted successfully"
      });

    } catch (error) {
      console.error("Delete Role Error:", error);
      return res.status(400).json({
        success: false,
        message: "Failed to delete role",
        error: error.message
      });
    }
  }

  // --------------------------------------------------
  // UPDATE ROLE PERMISSIONS
  // PUT /roles/:id/permissions
  // Body: { permissionIds: [] }
  // --------------------------------------------------
  async updatePermissions(req, res) {
    try {
      const { id } = req.params;
      const { permissionIds } = req.body;

      if (!Array.isArray(permissionIds)) {
        return res.status(400).json({
          success: false,
          message: "permissionIds must be an array"
        });
      }

      await roleService.updatePermissions(
        id,
        permissionIds,
        req.user
      );

      return res.status(200).json({
        success: true,
        message: "Role permissions updated successfully"
      });

    } catch (error) {
      console.error("Update Role Permissions Error:", error);
      return res.status(400).json({
        success: false,
        message: "Failed to update permissions",
        error: error.message
      });
    }
  }

}

export const roleController = new RoleController();