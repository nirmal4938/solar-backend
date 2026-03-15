import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

export const authenticate = async (req, res, next) => {
  try {
    /* ----------------------------------------
       1️⃣ Extract Authorization Header
    ---------------------------------------- */
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Token missing",
      });
    }

    /* ----------------------------------------
       2️⃣ Verify JWT
    ---------------------------------------- */
    let decoded;

    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        return res.status(401).json({
          message: "Token expired",
          code: "TOKEN_EXPIRED",
        });
      }

      if (err.name === "JsonWebTokenError") {
        return res.status(401).json({
          message: "Invalid token",
        });
      }

      throw err;
    }

    /* ----------------------------------------
       3️⃣ Validate Payload
    ---------------------------------------- */
    if (!decoded?.userId || !decoded?.organizationId) {
      return res.status(401).json({
        message: "Invalid token payload",
      });
    }

    /* ----------------------------------------
       4️⃣ Check User State
    ---------------------------------------- */
    const user = await User.findById(decoded.userId)
      .select("_id organization_id is_active")
      .lean();

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        message: "User account disabled",
      });
    }

    /* ----------------------------------------
       5️⃣ Organization Isolation (Multi-Tenant Safety)
    ---------------------------------------- */
    if (String(user.organization_id) !== String(decoded.organizationId)) {
      return res.status(403).json({
        message: "Organization access mismatch",
      });
    }

    /* ----------------------------------------
       6️⃣ Attach Identity Context
    ---------------------------------------- */
    req.user = {
      userId: decoded.userId,
      organizationId: decoded.organizationId,
    };

    next();
  } catch (error) {
    console.error("Auth middleware error:", error);

    return res.status(500).json({
      message: "Authentication processing failed",
    });
  }
};
