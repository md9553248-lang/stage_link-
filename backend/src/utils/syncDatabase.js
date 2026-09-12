// Run with: npm run db:migrate
// Creates or updates every table to match the current models. Intended for
// development; a real production rollout should use versioned migrations
// (e.g. sequelize-cli) instead of sync({ alter: true }).
const { sequelize } = require("../models");

async function main() {
  try {
    await sequelize.authenticate();
    console.log("✅ Connected to the database.");

    await sequelize.sync({ alter: true });
    console.log("✅ All tables synchronized successfully.");

    process.exit(0);
  } catch (err) {
    console.error("❌ Failed to synchronize the database:", err.message);
    process.exit(1);
  }
}

main();
