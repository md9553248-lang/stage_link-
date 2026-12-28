const rateLimit = require("express-rate-limit");
const env = require("../config/env");

const apiRateLimiter = rateLimit({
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

module.exports = apiRateLimiter;
