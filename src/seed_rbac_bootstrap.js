// seed_rbac_bootstrap.js
import mongoose from "mongoose";

import Organization from "./models/Organization.js";
import User from "./models/User.js";
import Role from "./models/Role.js";
import Permission from "./models/Permission.js";
import RolePermission from "./models/RolePermission.js";
import UserRole from "./models/UserRole.js";


const MONGO_URI =
  "mongodb+srv://nirmal_mongo_db:lIVAxqEqVue786eP@lms.hgumitz.mongodb.net/solar-db?retryWrites=true&w=majority";


// ----------------------------------------
// 1️⃣ GLOBAL PERMISSION MASTER SEED
// ----------------------------------------

async function seedGlobalPermissions() {
  const permissions = [
    // PLANT
    ["PLANT", "VIEW"], ["PLANT", "CREATE"],["PLANT", "EDIT"],["PLANT", "DELETE"],

    // BATTERY
    ["BATTERY", "VIEW"],["BATTERY", "CONTROL"],

    // BILLING
    ["BILLING", "VIEW"],["BILLING", "EXPORT"],

    // ESG
    ["ESG", "VIEW"],["ESG", "EXPORT"],

    // USER
    ["USER", "CREATE"],["USER", "EDIT"],["USER", "DELETE"],

    // dashboards
    ["GENERATION", "VIEW"],["CONSUMPTION", "VIEW"],["OPERATIONAL", "VIEW"],
  ];

  for (const [resource, action] of permissions) {
    await Permission.updateOne(
      { resource, action },
      { resource, action },
      { upsert: true }
    );
  }

  console.log("✅ Global permissions seeded");
}

// ----------------------------------------
// 2️⃣ ORG ROLE SEEDING
// ----------------------------------------

async function seedOrgRoles(orgId) {
  const roles = [
    {
      name: "SUPER_ADMIN",
      description: "Full system access",
      is_system_role: true,
    },
    {
      name: "ENERGY_MANAGER",
      description: "Plant & energy management",
      is_system_role: true,
    },
    {
      name: "ESG_AUDITOR",
      description: "Carbon & ESG reporting",
      is_system_role: true,
    },
  ];

  const createdRoles = [];

  for (const role of roles) {
    const r = await Role.findOneAndUpdate(
      { organization_id: orgId, name: role.name },
      { ...role, organization_id: orgId },
      { upsert: true, new: true }
    );
    createdRoles.push(r);
  }

  console.log("✅ Org roles seeded");
  return createdRoles;
}

// ----------------------------------------
// 3️⃣ ROLE PERMISSION MAPPING
// ----------------------------------------

async function mapRolePermissions(orgId) {
  const roles = await Role.find({ organization_id: orgId });
  const permissions = await Permission.find({});

  const getPermission = (res, act) =>
    permissions.find(p => p.resource === res && p.action === act);

  for (const role of roles) {
    let allowed = [];

    if (role.name === "SUPER_ADMIN") {
      allowed = permissions;
    }

    if (role.name === "ENERGY_MANAGER") {
      allowed = [
        getPermission("PLANT", "VIEW"),
        getPermission("PLANT", "EDIT"),
        getPermission("BATTERY", "VIEW"),
        getPermission("BATTERY", "CONTROL"),
        getPermission("BILLING", "VIEW"),
      ];
    }

    if (role.name === "ESG_AUDITOR") {
      allowed = [
        getPermission("ESG", "VIEW"),
        getPermission("ESG", "EXPORT"),
        getPermission("BILLING", "VIEW"),
      ];
    }

    for (const perm of allowed) {
      if (!perm) continue;

      await RolePermission.updateOne(
        { role_id: role._id, permission_id: perm._id },
        { role_id: role._id, permission_id: perm._id },
        { upsert: true }
      );
    }
  }

  console.log("✅ Role-Permission mapping complete");
}

// ----------------------------------------
// 4️⃣ ASSIGN SUPER ADMIN USER
// ----------------------------------------

async function assignSuperAdmin(userId, orgId) {
  const superAdminRole = await Role.findOne({
    organization_id: orgId,
    name: "SUPER_ADMIN",
  });

  await UserRole.updateOne(
    { user_id: userId, role_id: superAdminRole._id },
    { user_id: userId, role_id: superAdminRole._id },
    { upsert: true }
  );

  console.log("✅ SUPER_ADMIN assigned to user");
}

// ----------------------------------------
// 🚀 MAIN BOOTSTRAP
// ----------------------------------------

async function bootstrapRBAC() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("🔌 Mongo connected");

    await seedGlobalPermissions();

    const org = await Organization.findOne();
    if (!org) throw new Error("No organization found");

    const roles = await seedOrgRoles(org._id);
    await mapRolePermissions(org._id);

    const adminUser = await User.findOne({ email: "admin@solardemo.com" });
    if (!adminUser) throw new Error("Admin user not found");

    await assignSuperAdmin(adminUser._id, org._id);

    console.log("🎉 RBAC Bootstrap Completed Successfully");
    process.exit(0);

  } catch (err) {
    console.error("❌ RBAC Bootstrap Failed:", err);
    process.exit(1);
  }
}

bootstrapRBAC();