const ApiError = require("../utils/ApiError");

// Usage: roleMiddleware(ROLES.COMPANY) or roleMiddleware(ROLES.STUDENT, ROLES.ADMIN)
// Must run after authMiddleware, which sets req.user.
const roleMiddleware = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized("Authentication required"));
  }
  if (!allowedRoles.includes(req.user.role)) {
    return next(ApiError.forbidden("You do not have access to this resource"));
  }
  next();
};

module.exports = roleMiddleware;
