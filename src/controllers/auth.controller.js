import { signupService, loginService } from "../services/auth.service.js";
import { userRepository } from "../repositories/user.repository.js";
import { UserRoleRepository } from "../repositories/userRole.repository.js";
import { roleRepository } from "../repositories/role.repository.js";
import { OrganizationRepository } from "../repositories/organization.repository.js";

// ✅ Create an instance of the OrganizationRepository
const organizationRepository = new OrganizationRepository();
const userRoleRepository = new UserRoleRepository();
export const signup = async (req, res) => {
  try {
    const result = await signupService(req.body);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { accessToken, refreshToken } = await loginService(req.body);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ accessToken });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
export const refreshToken = async (req, res) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

    const accessToken = jwt.sign(
      { userId: payload.userId },
      process.env.JWT_SECRET,
      { expiresIn: "15m" },
    );

    res.json({ accessToken });
  } catch (err) {
    res.status(401).json({ message: "Invalid refresh token" });
  }
};

export const getProfile = async (req, res) => {
  try {
    const { userId, organizationId } = req.user;

    // 1️⃣ Fetch user (basic info)
    const user = await userRepository.findById(userId, organizationId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // 2️⃣ Fetch organization details (using instance)
    const organization = await organizationRepository.findById(organizationId);
    if (!organization)
      return res.status(404).json({ message: "Organization not found" });

    // 3️⃣ Fetch roles
    const roles = await userRoleRepository.getUserRoles(userId);

    // 4️⃣ Fetch permissions via roles
    const permissions = await roleRepository.getPermissionsByRoles(
      organizationId,
      roles.map((r) => r.name),
    );
    //  const plantAccess = await userRepository.getUserPlantAccess(userId);
    //  setPlantAccess(profile.plantAccess || []);
    // 5️⃣ Return structured response
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        is_active: user.is_active,
        last_login_at: user.last_login_at,
        created_at: user.created_at,
      },
      // plantAccess,
      organization, // Already cleaned by repository
      roles: roles.map((r) => r.name),
      permissions,
    });
  } catch (err) {
    console.error("getProfile error:", err);
    res.status(400).json({ message: err.message });
  }
};
export const logout = (req, res) => {
  res.clearCookie("refreshToken");
  res.json({ message: "Logged out" });
};
