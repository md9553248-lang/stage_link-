const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

const { EXPERIENCE_TYPES } = require("../utils/constants");

class Experience extends Model {}

Experience.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: false },
    title: { type: DataTypes.STRING, allowNull: false },
    company: { type: DataTypes.STRING, allowNull: true },
    location: { type: DataTypes.STRING, allowNull: true },
    type: { type: DataTypes.STRING, allowNull: false, defaultValue: "STAGE", validate: { isIn: [Object.values(EXPERIENCE_TYPES)] } },
    startDate: { type: DataTypes.DATEONLY, allowNull: true },
    endDate: { type: DataTypes.DATEONLY, allowNull: true },
    current: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    description: { type: DataTypes.TEXT, allowNull: true },
  },
  { sequelize, modelName: "Experience", tableName: "experiences" }
);

module.exports = Experience;
