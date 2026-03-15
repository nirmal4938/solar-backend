import Permission from "../models/Permission.js";

export class PermissionRepository {
  async findAll() {
    return Permission.find().sort({ resource: 1, action: 1 }).lean();
  }
}

export const permissionRepository = new PermissionRepository();