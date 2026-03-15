import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { userRepository } from "../repositories/user.repository.js";
import * as orgRepo from "../repositories/organization.repository.js";
import * as roleRepo from "../repositories/role.repository.js";
import * as userRoleRepo from "../repositories/userRole.repository.js";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";
const JWT_REFRESH_SECRET = process.env.JWT_SECRET || "JWT-REFRESH-SECRET";
export const signupService = async ({
  name,
  email,
  password,
  organization_name,
}) => {
  const existingUser = await userRepository.findByEmail(email);
  if (existingUser) {
    throw new Error("Email already registered");
  }

  // 1️⃣ Create Organization
  const org = await orgRepo.createOrganization({
    name: organization_name,
    email,
  });

  // 2️⃣ Hash Password
  const password_hash = await bcrypt.hash(password, 10);

  // 3️⃣ Create User
  const user = await userRepository.createUser({
    organization_id: org._id,
    name,
    email,
    password_hash,
  });

  // 4️⃣ Assign SUPER_ADMIN
  const superAdminRole = await roleRepo.findRole(org._id, "SUPER_ADMIN");
  if (!superAdminRole) {
    throw new Error("RBAC roles not initialized. Run bootstrap.");
  }

  await userRoleRepo.assignRole(user._id, superAdminRole._id);

  // 5️⃣ Generate JWT
  const token = jwt.sign(
    {
      userId: user._id,
      organizationId: org._id,
    },
    JWT_SECRET,
    { expiresIn: "1d" },
  );

  return { user, token };
};

export const loginService = async ({ email, password }) => {
  const user = await userRepository.findByEmail(email);
  if (!user) throw new Error("Invalid credentials");

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) throw new Error("Invalid credentials");

  if (!user.is_active) throw new Error("User account disabled");

  await userRepository.updateLastLogin(user._id);

  const accessToken = jwt.sign(
    { userId: user._id, organizationId: user.organization_id },
    JWT_SECRET,
    { expiresIn: "15m" },
  );

  const refreshToken = jwt.sign({ userId: user._id }, JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });

  return { accessToken, refreshToken };
};

// export const loginService = async ({ email, password }) => {
//   const user = await userRepository.findByEmail(email);
//   console.log("user", user)
//   if (!user) {
//     throw new Error("Invalid credentials");
//   }

//   if (!user.is_active) {
//     throw new Error("Account disabled");
//   }

//   const isMatch = await bcrypt.compare(password, user.password_hash);
//   if (!isMatch) {
//     throw new Error("Invalid credentials");
//   }

//   await userRepository.updateLastLogin(user._id);

//   const token = jwt.sign(
//     {
//       userId: user._id,
//       organizationId: user.organization_id,
//     },
//     JWT_SECRET,
//     { expiresIn: "1d" }
//   );

//   return { user, token };
// };
