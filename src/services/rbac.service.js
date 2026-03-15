import Role from "../models/Role.js";

export const seedDefaultRoles = async (orgId) => {
  const roles = await Role.insertMany([
    { organization_id: orgId, name: "SUPER_ADMIN", is_system_role: true },
    { organization_id: orgId, name: "ENERGY_MANAGER", is_system_role: true },
    { organization_id: orgId, name: "ESG_AUDITOR", is_system_role: true }
  ]);

  return roles;
};