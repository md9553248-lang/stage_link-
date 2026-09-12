const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

const { SKILL_LEVELS } = require("../utils/constants");

class StudentSkill extends Model {}

StudentSkill.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    level: { type: DataTypes.STRING, allowNull: false, defaultValue: "INTERMEDIAIRE", validate: { isIn: [Object.values(SKILL_LEVELS)] } },
  },
  {
    sequelize,
    modelName: "StudentSkill",
    tableName: "student_skills",
    indexes: [{ unique: true, fields: ["student_id", "name"] }],
  }
);

module.exports = StudentSkill;
