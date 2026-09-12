const app = require("./app");
const env = require("./config/env");
const { sequelize } = require("./models");

async function start() {
  let dbConnected = false;

  try {
    await sequelize.authenticate();
    dbConnected = true;
    // eslint-disable-next-line no-console
    console.log(`✅ Database connection established (${env.db.dialect}://${env.db.host}:${env.db.port}/${env.db.name})`);
  } catch (err) {
    // The API can still boot without a live database — useful for a first
    // smoke test of /api/health before any datastore is provisioned. Every
    // route that touches the database will naturally fail until a real
    // connection is configured in .env.
    // eslint-disable-next-line no-console
    console.warn("⚠️  Could not connect to the database. The API will start anyway.");
    // eslint-disable-next-line no-console
    console.warn(`   Reason: ${err.message}`);
  }

  if (dbConnected && env.db.sync) {
    try {
      await sequelize.sync({ alter: true });
      // eslint-disable-next-line no-console
      console.log("✅ Database schema synchronized (DB_SYNC=true)");
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn("⚠️  Database connected, but schema synchronization failed.");
      // eslint-disable-next-line no-console
      console.warn(`   Reason: ${err.message}`);
    }
  }

  app.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`🚀 StageLink API listening on http://localhost:${env.port}`);
    // eslint-disable-next-line no-console
    console.log(`   Health check: http://localhost:${env.port}/api/health`);
    // eslint-disable-next-line no-console
    console.log(`   API base:     http://localhost:${env.port}${env.apiPrefix}`);
  });
}

process.on("unhandledRejection", (err) => {
  // eslint-disable-next-line no-console
  console.error("Unhandled promise rejection:", err);
});

start();
