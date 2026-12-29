const rateLimit = require("express-rate-limit");
const env = require("../config/env");

const apiRateLimiter = rateLimit({
  // La messagerie interroge souvent le serveur : elle a sa propre limite.
  skip: (req) =>
    /^\/messages(\/|$)/i.test(req.path) ||
    (req.method === "POST" && /^\/auth\/login\/?$/i.test(req.path)),
  windowMs: env.rateLimit.windowMinutes * 60 * 1000,
  max: env.rateLimit.maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});

const strictLimiter = (limit, extra = {}) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Trop de tentatives. Réessayez dans 15 minutes." },
    ...extra,
  });

apiRateLimiter.loginLimiter = strictLimiter(10, { skipSuccessfulRequests: true });
apiRateLimiter.mailLimiter = strictLimiter(5);

apiRateLimiter.messagingLimiter = strictLimiter(3000);
// Par compte : un Wi-Fi partagé ne pénalise pas tout le monde.
apiRateLimiter.sendMessageLimiter = strictLimiter(30, { windowMs: 60 * 1000, keyGenerator: (req) => req.user.id,
  message: { success: false, message: "Vous envoyez trop de messages. Patientez une minute." } });

module.exports = apiRateLimiter;
