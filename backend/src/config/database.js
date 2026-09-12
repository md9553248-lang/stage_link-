const { Sequelize } = require("sequelize");
const env = require("./env");

// A single Sequelize instance shared by every model. The dialect (postgres
// or mysql) is entirely driven by DB_DIALECT in .env, so switching engines
// never requires touching application code — only configuration.
const sequelize = new Sequelize(env.db.name, env.db.user, env.db.password, {
  host: env.db.host,
  port: env.db.port,
  dialect: env.db.dialect, // "postgres" | "mysql"
  logging: env.isProduction ? false : console.log,
  define: {
    underscored: true, // snake_case column names in the DB
    timestamps: true,
  },
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

module.exports = sequelize;
