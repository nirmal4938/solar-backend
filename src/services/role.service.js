import { roleRepository } from "../repositories/role.repository.js";

export class RoleService {
  async getAllRoles(user) {
    return roleRepository.findAll(user.organizationId);
  }

  async createRole(data, user) {
    return roleRepository.create({
      ...data,
      organization_id: user.organizationId
    });
  }

  async updateRole(id, data, user) {
    return roleRepository.update(id, user.organizationId, data);
  }

  async deleteRole(id, user) {
    return roleRepository.softDelete(id, user.organizationId);
  }

  async updatePermissions(roleId, permissionIds, user) {
    return roleRepository.replaceRolePermissions(roleId, permissionIds);
  }
  async getRoleById(id, user) {
  // 1️⃣ Fetch the role (org scoped)
  const role = await roleRepository.findById(id, user.organizationId);
  if (!role) return null;

  // 2️⃣ Fetch assigned permissions as array of keys: ["PLANT_VIEW", "BATTERY_CONTROL"]
  const permissions = await roleRepository.getPermissionsByRoleId(id);

  return {
    ...role,
    permissions
  };
}
}

export const roleService = new RoleService();