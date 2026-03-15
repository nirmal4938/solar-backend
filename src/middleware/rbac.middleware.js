import { UserRoleRepository } from "../repositories/userRole.repository.js";
import { roleRepository } from "../repositories/role.repository.js";
const userRoleRepository = new UserRoleRepository();
export const authorize = (resource, action) => {
  return async (req, res, next) => {
    const { roles, organization_id } = req.user;

    const permissions = await getPermissionsForRoles(roles, organization_id);

    const allowed = permissions.some(
      p => p.resource === resource && p.action === action
    );

    if (!allowed) {
      return res.status(403).json({ message: "Forbidden" });
    }

    next();
  };
};

export const requirePermission = (permission) => {

  return async (req, res, next) => {
    const { userId, organizationId } = req.user;

    const roles = await userRoleRepository.getUserRoles(userId);
    const permissions = await roleRepository.getPermissionsByRoles(
      organizationId,
      roles.map(r => r.name)
    );
   console.log("-------->", permissions, permission)
    if (!permissions.includes(permission)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    next();
  };
};