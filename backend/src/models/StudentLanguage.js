const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

const { LANGUAGE_LEVELS } = require("../utils/constants");

class StudentLanguage extends Model {}

StudentLanguage.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    level: { type: DataTypes.STRING, allowNull: false, defaultValue: "INTERMEDIAIRE", validate: { isIn: [Object.values(LANGUAGE_LEVELS)] } },
  },
  {
    sequelize,
    modelName: "StudentLanguage",
    tableName: "student_languages",
    indexes: [{ unique: true, fields: ["student_id", "name"] }],
  }
);

module.exports = StudentLanguage;
