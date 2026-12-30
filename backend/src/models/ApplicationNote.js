const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class ApplicationNote extends Model {}

ApplicationNote.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    applicationId: { type: DataTypes.UUID, allowNull: false },
    authorUserId: { type: DataTypes.UUID, allowNull: true },
    content: { type: DataTypes.TEXT, allowNull: false },
  },
  {
    sequelize,
    modelName: "ApplicationNote",
    tableName: "application_notes",
    indexes: [{ fields: ["application_id"] }],
  }
);

module.exports = ApplicationNote;
