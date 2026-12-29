const { verifyToken } = require("../utils/jwt");
const { User } = require("../models");
const asyncHandler = require("../utils/asyncHandler");

// Route publique qui en montre davantage à un utilisateur connecté et autorisé.
module.exports = asyncHandler(async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme === "Bearer" && token) {
    try {
      const user = await User.findByPk(verifyToken(token).userId, { attributes: { exclude: ["passwordHash"] } });
      if (user && user.isActive) req.user = user;
    } catch {
      // jeton invalide : visiteur anonyme
    }
  }
  next();
});
