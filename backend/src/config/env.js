const dotenv = require("dotenv");

dotenv.config();

function required(name, fallback = undefined) {
  const value = process.env[name] ?? fallback;
  return value;
}

const env = {
  nodeEnv: required("NODE_ENV", "development"),
  port: parseInt(required("PORT", "5000"), 10),
  apiPrefix: required("API_PREFIX", "/api/v1"),
  clientUrl: required("CLIENT_URL", "http://localhost:5173"),

  db: {
    dialect: required("DB_DIALECT", "postgres"),
    host: required("DB_HOST", "localhost"),
    port: parseInt(required("DB_PORT", "5432"), 10),
    name: required("DB_NAME", "stagelink_senegal"),
    user: required("DB_USER", "stagelink_user"),
    password: required("DB_PASSWORD", ""),
    sync: required("DB_SYNC", "false") === "true",
  },

  jwt: {
    secret: required("JWT_SECRET", "insecure_default_secret_change_me"),
    expiresIn: required("JWT_EXPIRES_IN", "7d"),
  },

  bcryptSaltRounds: parseInt(required("BCRYPT_SALT_ROUNDS", "10"), 10),

  rateLimit: {
    windowMinutes: parseInt(required("RATE_LIMIT_WINDOW_MINUTES", "15"), 10),
    maxRequests: parseInt(required("RATE_LIMIT_MAX_REQUESTS", "200"), 10),
  },

  isProduction: required("NODE_ENV", "development") === "production",
};

module.exports = env;
