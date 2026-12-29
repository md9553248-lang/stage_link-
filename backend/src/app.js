const express = require("express");
require("./services/notificationMailer");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const path = require("path");

const env = require("./config/env");
const healthRoutes = require("./routes/healthRoutes");
const v1Router = require("./routes/v1");
const notFoundMiddleware = require("./middlewares/notFoundMiddleware");
const errorMiddleware = require("./middlewares/errorMiddleware");
const apiRateLimiter = require("./middlewares/rateLimiter");

const app = express();

// ── Security & parsing ────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(compression());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// ── Static file serving (uploaded CVs and profile photos) ──────────
// Seuls les photos et logos sont publics. CV et documents passent par des routes protégées.
["profiles", "logos"].forEach((dir) => {
  app.use(`/uploads/${dir}`, express.static(path.join(__dirname, "..", "uploads", dir)));
});

// ── Logging ────────────────────────────────────────────────
app.use(morgan(env.isProduction ? "combined" : "dev"));

// ── Rate limiting (applied to the whole API, not the health check) ──
app.use(env.apiPrefix, apiRateLimiter);

// ── Routes ─────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ success: true, message: "StageLink Sénégal API — see /api/health" });
});
app.use("/api/health", healthRoutes);
app.use(env.apiPrefix, v1Router);

// ── 404 + centralized error handling ────────────────────────
app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
