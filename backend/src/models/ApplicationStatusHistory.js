const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

// A simple append-only log of everything that happened to an application.
// `status` is a free string (not FK-constrained to Application's own
// status enum) so it can also record events that aren't a status per se,
// like "VIEWED" or "CREATED".
class ApplicationStatusHistory extends Model {}

ApplicationStatusHistory.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    applicationId: { type: DataTypes.UUID, allowNull: false },
    status: { type: DataTypes.STRING, allowNull: false },
    previousStatus: { type: DataTypes.STRING, allowNull: true },
    changedByUserId: { type: DataTypes.UUID, allowNull: true },
    note: { type: DataTypes.STRING, allowNull: true },
  },
  {
    sequelize,
    modelName: "ApplicationStatusHistory",
    tableName: "application_status_history",
    updatedAt: false, // append-only; createdAt alone is the timeline timestamp
    indexes: [{ fields: ["application_id"] }],
  }
);

module.exports = ApplicationStatusHistory;
