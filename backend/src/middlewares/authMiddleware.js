const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { verifyToken } = require("../utils/jwt");
const { User } = require("../models");

// Verifies the Authorization: Bearer <token> header, then loads the
// corresponding user (minus password) onto req.user for downstream
// controllers and the roleMiddleware.
const authMiddleware = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw ApiError.unauthorized("Authentication token missing");
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    throw ApiError.unauthorized("Invalid or expired token");
  }

  const user = await User.findByPk(payload.userId, {
    attributes: { exclude: ["passwordHash"] },
  });

  if (!user || !user.isActive) {
    throw ApiError.unauthorized("Account no longer active");
  }

  // Les sessions ouvertes avant un changement de mot de passe sont fermées.
  if (user.passwordChangedAt && payload.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)) {
    throw ApiError.unauthorized("Session expirée, reconnectez-vous");
  }

  req.user = user;
  next();
});

module.exports = authMiddleware;
