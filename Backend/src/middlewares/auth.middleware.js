import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

const JWT_SECRET = process.env.JWT_ACCESS_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_ACCESS_SECRET is not defined in environment variables");
}

/**
 * Authenticate middleware: verifies JWT access token and attaches user to req.user.
 * Token can be sent as Bearer in Authorization header or as access_token cookie.
 */
export const authenticate = async (req, res, next) => {
  try {
    let token = null;

    const authHeader = req.headers.authorization || "";
    if (authHeader.startsWith("Bearer ")) {
      token = authHeader.slice(7);
    } else if (req.cookies && req.cookies.access_token) {
      token = req.cookies.access_token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
        errors: [{ field: "token", message: "Missing or invalid access token" }],
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findById(decoded.userId).select("-passwordHash");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
        errors: [{ field: "token", message: "Token belongs to a non-existent user" }],
      });
    }

    if (user.status === "suspended") {
      return res.status(403).json({
        success: false,
        message: "Account suspended",
        errors: [{ field: "status", message: "This account has been suspended" }],
      });
    }

    req.user = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired",
        errors: [{ field: "token", message: "Access token has expired" }],
      });
    }
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
        errors: [{ field: "token", message: "Malformed access token" }],
      });
    }
    next(error);
  }
};

/**
 * Role-based authorization middleware. Accepts a single role or an array of allowed roles.
 * Usage: authorize("admin"), authorize(["insider", "admin"])
 */
export const authorize = (...roles) => {
  const allowed = roles.flat();
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions",
        errors: [{ field: "role", message: `Required role(s): ${allowed.join(", ")}` }],
      });
    }
    next();
  };
};

/**
 * Ownership check middleware. Ensures the authenticated user owns the resource
 * identified by req.params.id (or a custom param name), or is an admin.
 * Options: { param: "id", ownerField: "userId" }
 */
export const checkOwnership = (Model, options = {}) => {
  const { param = "id", ownerField = "userId" } = options;
  return async (req, res, next) => {
    try {
      const resourceId = req.params[param];
      if (!resourceId) {
        return res.status(400).json({
          success: false,
          message: "Resource ID is required",
        });
      }

      const resource = await Model.findById(resourceId);
      if (!resource) {
        return res.status(404).json({
          success: false,
          message: `${Model.modelName} not found`,
        });
      }

      const ownerId = resource[ownerField] || resource.hostId;
      const isOwner = ownerId && ownerId.toString() === req.user.userId;
      const isAdmin = req.user.role === "admin";

      if (!isOwner && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: "Not authorized to modify this resource",
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      next(error);
    }
  };
};
