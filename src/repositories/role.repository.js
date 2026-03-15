import mongoose from "mongoose";
import Role from "../models/Role.js";
import RolePermission from "../models/RolePermission.js";
import UserRole from "../models/UserRole.js";
import Permission from "../models/Permission.js";

export class RoleRepository {

  // --------------------------------------------------
  // FIND ALL ROLES (ORG SCOPED)
  // --------------------------------------------------
  async findAll(orgId) {
    return Role.find({
      organization_id: orgId,
    //   is_deleted: false
    }).lean();
  }

  // --------------------------------------------------
  // CREATE ROLE
  // --------------------------------------------------
  async create(data) {
    return Role.create(data);
  }

  // --------------------------------------------------
  // UPDATE ROLE
  // --------------------------------------------------
 async  update(id, orgId, updates) {
  // 1. Update role basic info
  const updatedRole = await Role.findOneAndUpdate(
    {
      _id: id,
      organization_id: orgId,
    },
    {
      name: updates.name,
      description: updates.description,
      is_system_role: updates.is_system_role ?? false,
    },
    { new: true }
  );

  if (!updatedRole) return null;

  // 2. Update role_permissions mapping
  if (updates.permissions) {
    // Remove existing mappings
    await RolePermission.deleteMany({ role_id: id });

    // Insert new mappings
    if (updates.permissions.length > 0) {
      const rolePermDocs = updates.permissions.map((permId) => ({
        role_id: id,
        permission_id: permId,
      }));
      await RolePermission.insertMany(rolePermDocs);
    }
  }

  // 3. Fetch updated permissions for response
  const rolePerms = await RolePermission.find({ role_id: id });
  updatedRole.permissions = rolePerms.map((rp) => rp.permission_id);

  return updatedRole;
}

  // --------------------------------------------------
  // SOFT DELETE ROLE
  // --------------------------------------------------
  async softDelete(id, orgId) {
    return Role.findOneAndUpdate(
      {
        _id: id,
        organization_id: orgId
      },
      {
        is_deleted: true,
        deleted_at: new Date()
      },
      { new: true }
    );
  }

  // --------------------------------------------------
  // REPLACE ROLE PERMISSIONS
  // --------------------------------------------------
  async replaceRolePermissions(roleId, permissionIds) {
    await RolePermission.deleteMany({ role_id: roleId });

    if (!permissionIds || !permissionIds.length) return [];

    const docs = permissionIds.map(pid => ({
      role_id: roleId,
      permission_id: pid
    }));

    return RolePermission.insertMany(docs);
  }

  // --------------------------------------------------
  // ASSIGN ROLES TO USER
  // --------------------------------------------------
  async assignRolesToUser(userId, roleIds) {
    const docs = roleIds.map(rid => ({
      user_id: userId,
      role_id: rid
    }));

    return UserRole.insertMany(docs);
  }

  async replaceUserRoles(userId, roleIds) {
    await UserRole.deleteMany({ user_id: userId });
    return this.assignRolesToUser(userId, roleIds);
  }

  // ==================================================
  // 🔥 NEW FUNCTION FOR PROFILE API
  // ==================================================
  // GET PERMISSIONS BY ROLE NAMES
  // ==================================================

  async getPermissionsByRoles(orgId, roleNames) {

    if (!roleNames || roleNames.length === 0) return [];

    // 1️⃣ Get roles by name (org scoped)
    const roles = await Role.find({
      organization_id: orgId,
      name: { $in: roleNames },
    //   is_deleted: false
    }).select("_id").lean();

    if (!roles.length) return [];

    const roleIds = roles.map(r => r._id);

    // 2️⃣ Get role-permission mappings
    const rolePermissions = await RolePermission.find({
      role_id: { $in: roleIds }
    }).select("permission_id").lean();

    if (!rolePermissions.length) return [];

    const permissionIds = rolePermissions.map(rp => rp.permission_id);

    // 3️⃣ Fetch permission records
    const permissions = await Permission.find({
      _id: { $in: permissionIds }
    }).lean();

    // 4️⃣ Return normalized permission keys
    // Example output: ["PLANT_VIEW", "USER_UPDATE"]
    return permissions.map(p => `${p.resource}_${p.action}`);
  }



  // --------------------------------------------------
// FIND ROLE BY ID (org scoped)
// --------------------------------------------------
async findById(id, orgId) {
  return Role.findOne({
    _id: id,
    organization_id: orgId,
    // is_deleted: false
  }).lean();
}

// --------------------------------------------------
// GET PERMISSIONS ASSIGNED TO ROLE
// --------------------------------------------------
async getPermissionsByRoleId(roleId) {
  const rolePermissions = await RolePermission.find({ role_id: roleId })
    .select("permission_id")
    .lean();

  if (!rolePermissions.length) return [];

  const permissionIds = rolePermissions.map(rp => rp.permission_id);

  const permissions = await Permission.find({ _id: { $in: permissionIds } }).lean();

  return permissions.map(p => `${p.resource}_${p.action}`);
}
}

export const roleRepository = new RoleRepository();