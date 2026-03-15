// =====================================================
// 👥 USER ROLE REPOSITORY
// Class-Based Implementation
// =====================================================

import mongoose from "mongoose";
import UserRole from "../models/UserRole.js";

export class UserRoleRepository {

  /**
   * Assign a role to a user
   * @param {string} userId
   * @param {string} roleId
   * @returns {Promise<Object>}
   */
  async assignRole(userId, roleId) {
    return UserRole.create({
      user_id: userId,
      role_id: roleId,
    });
  }

  /**
   * Get all roles for a specific user
   * @param {string} userId
   * @returns {Promise<Array>}
   */
  async getUserRoles(userId) {
    const userRoles = await UserRole.find({ user_id: userId })
      .populate({
        path: "role_id",
        select: "name organization_id"
      });
    return userRoles.map(ur => ur.role_id);
  }

  /**
   * Find UserRole documents for multiple users
   * @param {Array<string>} userIds
   * @returns {Promise<Array>}
   */
  async findByUserIds(userIds) {
    return UserRole.find({
      user_id: { $in: userIds }
    })
      .populate({
        path: "role_id",
        select: "name"
      })
      .lean();
  }

  /**
   * Find UserRole documents for a single user
   * @param {string} userId
   * @returns {Promise<Array>}
   */
  async findByUserId(userId) {
    const objectUserId = new mongoose.Types.ObjectId(userId);
    return UserRole.find({
      user_id: objectUserId
    })
      .populate({
        path: "role_id",
        select: "name"
      })
      .lean();
  }

  /**
   * Delete all roles assigned to a user
   * @param {string} userId
   * @returns {Promise<Object>}
   */
  async deleteByUserId(userId) {
    return UserRole.deleteMany({ user_id: userId });
  }

}