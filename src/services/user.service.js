import bcrypt from "bcryptjs";
import { userRepository } from "../repositories/user.repository.js";
import { roleRepository } from "../repositories/role.repository.js";
import { UserRoleRepository } from "../repositories/userRole.repository.js";

export class UserService {
async getAllUsers(authenticatedUser) {

  // 1️⃣ Extract organization scope from logged-in user
  const organizationId = authenticatedUser.organizationId;

  // 2️⃣ Fetch all users under this organization
  const organizationUsers =
    await userRepository.findAllByOrganization(organizationId);

  if (!organizationUsers.length) {
    return [];
  }

  // 3️⃣ Collect user IDs
  const organizationUserIds =
    organizationUsers.map(user => user._id);

  // 4️⃣ Fetch role mappings for these users
  const userRoleMappings =
    await UserRoleRepository.findByUserIds(organizationUserIds);

  // 5️⃣ Build a lookup map: userId → [roleNames]
  const rolesByUserId = {};

  userRoleMappings.forEach(userRoleMapping => {

    const mappedUserId =
      userRoleMapping.user_id.toString();

    if (!rolesByUserId[mappedUserId]) {
      rolesByUserId[mappedUserId] = [];
    }

    if (userRoleMapping.role_id) {
      rolesByUserId[mappedUserId].push(
        userRoleMapping.role_id.name
      );
    }
  });

  // 6️⃣ Attach roles to users
  const enrichedUsers = organizationUsers.map(user => ({
    ...user,
    roles: rolesByUserId[user._id.toString()] || []
  }));

  return enrichedUsers;
}

  async getUserById(id, currentUser) {
    const user = await userRepository.findById(id, currentUser.organizationId);
    const userRoleMappings = await UserRoleRepository.findByUserId(id)
    const roleNames = userRoleMappings.reduce((acc, mapping) => {
  if (mapping.role_id?.name) {
    acc.push(mapping.role_id.name);
  }
  return acc;
}, []);
    if (!user) throw new Error("User not found");
    return{...user, roles: roleNames};
  }

  async createUser(data, currentUser) {
    const { name, email, password, roleIds = [] } = data;

    const existing = await userRepository.findByEmail(email);
    if (existing) throw new Error("Email already exists");

    const password_hash = await bcrypt.hash(password, 10);

    const user = await userRepository.create({
      name,
      email,
      password_hash,
      organization_id: currentUser.organizationId
    });

    if (roleIds.length) {
      await roleRepository.assignRolesToUser(user._id, roleIds);
    }

    return user;
  }

  async updateUser(id, data, currentUser) {
    const user = await userRepository.findById(id, currentUser.organizationId);
    if (!user) throw new Error("User not found");

    if (data.password) {
      data.password_hash = await bcrypt.hash(data.password, 10);
      delete data.password;
    }

    if (data.roleIds) {
      await roleRepository.replaceUserRoles(id, data.roleIds);
      delete data.roleIds;
    }

    return userRepository.update(id, currentUser.organizationId, data);
  }

  async deleteUser(id, currentUser) {
    return userRepository.softDelete(id, currentUser.organizationId);
  }

//   async getUserAudit(userId, currentUser) {
//     return userRepository.getAuditLogs(userId, currentUser.organizationId);
//   }
}

export const userService = new UserService();