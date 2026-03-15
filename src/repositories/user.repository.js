import mongoose from "mongoose";
import User from "../models/User.js";
import UserRole from "../models/UserRole.js";

export class UserRepository {

  // --------------------------------------------------
  // FIND ALL USERS BY ORG
  // --------------------------------------------------
  async findAllByOrganization(orgId) {
    // console.log("orgId", orgId)
    return User.find({
      organization_id: orgId,
    })
      .select("-password_hash")
      .lean();
  }

  // --------------------------------------------------
  // FIND USER BY ID (ORG SCOPED)
  // --------------------------------------------------
  async findById(id, orgId) {
    return User.findOne({
      _id: id,
      organization_id: orgId,
    })
      .select("-password_hash")
      .lean();
  }

  // --------------------------------------------------
  // FIND BY EMAIL (FOR LOGIN)
  // ⚠ Must include password_hash
  // --------------------------------------------------
  async findByEmail(email) {
    return User.findOne({
      email,
    }); // do NOT use .select() here (login needs password_hash)
  }

  // --------------------------------------------------
  // CREATE USER
  // --------------------------------------------------
  async create(data) {
    return User.create(data);
  }

  // --------------------------------------------------
  // UPDATE USER
  // --------------------------------------------------
  async update(id, orgId, updates) {
    return User.findOneAndUpdate(
      {
        _id: id,
        organization_id: orgId,
        
      },
      updates,
      { new: true }
    ).select("-password_hash");
  }

  // --------------------------------------------------
  // SOFT DELETE
  // --------------------------------------------------
  async softDelete(id, orgId) {
    return User.findOneAndUpdate(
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
  // ✅ UPDATE LAST LOGIN (FOR AUTH SERVICE)
  // --------------------------------------------------
  async updateLastLogin(userId) {
    return User.findByIdAndUpdate(
      userId,
      {
        last_login_at: new Date()
      },
      { new: false }
    );
  }

}

export const userRepository = new UserRepository();