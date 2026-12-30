const dotenv = require("dotenv");

dotenv.config();

function required(name, fallback = undefined) {
  const value = process.env[name] ?? fallback;
  return value;
}

function positiveInteger(name, fallback) {
  const value = Number(required(name, String(fallback)));
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`${name} doit être un entier positif.`);
  }
  return value;
}

const dbDialect = required("DB_DIALECT", "mysql").trim().toLowerCase();
if (!["mysql", "postgres"].includes(dbDialect)) {
  throw new Error("DB_DIALECT doit être « mysql » ou « postgres ».");
}

const env = {
  nodeEnv: required("NODE_ENV", "development"),
  port: positiveInteger("PORT", 5000),
  apiPrefix: required("API_PREFIX", "/api/v1"),
  clientUrl: required("CLIENT_URL", "http://localhost:5173"),

  db: {
    dialect: dbDialect,
    host: required("DB_HOST", "localhost"),
    port: positiveInteger("DB_PORT", dbDialect === "postgres" ? 5432 : 3306),
    name: required("DB_NAME", "stagelink_senegal"),
    user: required("DB_USER", "stagelink_user"),
    password: required("DB_PASSWORD", ""),
    sync: required("DB_SYNC", "false") === "true",
  },

  jwt: {
    secret: required("JWT_SECRET"),
    expiresIn: required("JWT_EXPIRES_IN", "7d"),
  },

  smtp: {
    host: required("SMTP_HOST", ""),
    port: parseInt(required("SMTP_PORT", "587"), 10),
    user: required("SMTP_USER", ""),
    password: required("SMTP_PASSWORD", ""),
    from: required("MAIL_FROM", "StageLink Sénégal <no-reply@stagelink.local>"),
  },

  bcryptSaltRounds: parseInt(required("BCRYPT_SALT_ROUNDS", "10"), 10),

  rateLimit: {
    windowMinutes: parseInt(required("RATE_LIMIT_WINDOW_MINUTES", "15"), 10),
    maxRequests: parseInt(required("RATE_LIMIT_MAX_REQUESTS", "200"), 10),
  },

  isProduction: required("NODE_ENV", "development") === "production",
};

const PLACEHOLDER = "change_this_to_a_long_random_secret";
if (!env.jwt.secret || (env.isProduction && env.jwt.secret === PLACEHOLDER)) {
  throw new Error("JWT_SECRET manquant ou par défaut : définissez une longue valeur aléatoire dans backend/.env");
}

module.exports = env;
