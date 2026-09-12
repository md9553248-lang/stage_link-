const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");
const { INTERNSHIP_TYPES, WORK_MODES } = require("../utils/constants");

class InternshipPreference extends Model {}

InternshipPreference.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: false, unique: true },
    domains: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    jobTitles: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    regions: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    cities: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    type: { type: DataTypes.STRING, allowNull: true, validate: { isIn: [Object.values(INTERNSHIP_TYPES)] } },
    duration: { type: DataTypes.STRING, allowNull: true },
    workModes: { type: DataTypes.JSON, allowNull: false, defaultValue: [] }, // subset of WORK_MODES values
    availableFrom: { type: DataTypes.DATEONLY, allowNull: true },
  },
  { sequelize, modelName: "InternshipPreference", tableName: "internship_preferences" }
);

module.exports = InternshipPreference;
