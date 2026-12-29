const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

// Une conversation = les messages d'une candidature.
class Message extends Model {}

Message.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    applicationId: { type: DataTypes.UUID, allowNull: false },
    senderUserId: { type: DataTypes.UUID, allowNull: true },
    senderSide: { type: DataTypes.STRING(10), allowNull: false, validate: { isIn: [["STUDENT", "COMPANY"]] } },
    body: { type: DataTypes.TEXT, allowNull: false },
    readAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize,
    modelName: "Message",
    tableName: "messages",
    indexes: [{ fields: ["application_id", "created_at"] }],
  }
);

module.exports = Message;
