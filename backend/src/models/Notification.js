const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");
const { NOTIFICATION_TYPES } = require("../utils/constants");

class Notification extends Model {}

Notification.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    // The recipient is always a User (student or company account).
    userId: { type: DataTypes.UUID, allowNull: false },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { isIn: [Object.values(NOTIFICATION_TYPES)] },
    },
    message: { type: DataTypes.STRING, allowNull: false },
    // Optional pointer to the related resource (an internship id, an
    // application id, etc.) so the frontend can deep-link on click.
    relatedId: { type: DataTypes.UUID, allowNull: true },
    isRead: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  {
    sequelize,
    modelName: "Notification",
    tableName: "notifications",
  }
);

module.exports = Notification;
