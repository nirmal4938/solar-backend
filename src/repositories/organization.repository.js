// =====================================================
// 🏢 ORGANIZATION REPOSITORY
// Class-Based Repository
// =====================================================

import Organization from "../models/Organization.js";

export class OrganizationRepository {

  /**
   * Convert Mongoose document to plain JS object with only needed fields
   * @param {Object} orgDoc
   * @returns {Object|null}
   */
  cleanOrganization(orgDoc) {
    if (!orgDoc) return null;
    return {
      id: orgDoc._id.toString(),
      name: orgDoc.name,
      email: orgDoc.email,
      subscription_plan: orgDoc.subscription_plan,
      subscription_status: orgDoc.subscription_status,
      subscription_start_date: orgDoc.subscription_start_date,
      subscription_end_date: orgDoc.subscription_end_date || null,
      max_plants: orgDoc.max_plants,
      max_users: orgDoc.max_users,
      is_active: orgDoc.is_active,
      created_at: orgDoc.created_at,
      is_deleted: orgDoc.is_deleted,
      deleted_at: orgDoc.deleted_at || null,
    };
  }

  /**
   * Find organization by ID
   * @param {string} id
   * @returns {Object|null}
   */
  async findById(id) {
    const org = await Organization.findById(id).lean();
    return this.cleanOrganization(org);
  }

  /**
   * Create a new organization
   * @param {Object} data
   * @returns {Object}
   */
  async create(data) {
    const org = await Organization.create({
      subscription_plan: "TRIAL",
      subscription_status: "ACTIVE",
      subscription_start_date: new Date(),
      max_plants: 5,
      max_users: 5,
      is_active: true,
      ...data,
    });
    return this.cleanOrganization(org);
  }

  /**
   * Update an existing organization by ID
   * @param {string} id
   * @param {Object} data
   * @returns {Object|null}
   */
  async update(id, data) {
    const org = await Organization.findByIdAndUpdate(
      id,
      { ...data },
      { new: true, runValidators: true }
    ).lean();
    return this.cleanOrganization(org);
  }
}