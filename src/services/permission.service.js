import { permissionRepository } from "../repositories/permission.repository.js";

export class PermissionService {
  async getAllPermissions() {
    return permissionRepository.findAll();
  }
}

export const permissionService = new PermissionService();