const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");
const { INTERNSHIP_STATUSES, INTERNSHIP_TYPES, WORK_MODES } = require("../utils/constants");

class Internship extends Model {}

Internship.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    companyId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    missions: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    skillsRequired: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    skillsNiceToHave: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    benefits: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    region: { type: DataTypes.STRING, allowNull: false },
    domain: { type: DataTypes.STRING, allowNull: false },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { isIn: [Object.values(INTERNSHIP_TYPES)] },
    },
    workMode: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: WORK_MODES.ON_SITE,
      validate: { isIn: [Object.values(WORK_MODES)] },
    },
    duration: { type: DataTypes.STRING, allowNull: false }, // e.g. "3 mois"
    requiredLevel: { type: DataTypes.STRING, allowNull: true }, // e.g. "Licence 2" — used for matching
    minExperienceMonths: { type: DataTypes.INTEGER, allowNull: true }, // recommended, not eliminatory
    applicationDeadline: { type: DataTypes.DATEONLY, allowNull: true },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: INTERNSHIP_STATUSES.PUBLISHED,
      validate: { isIn: [Object.values(INTERNSHIP_STATUSES)] },
    },
  },
  {
    sequelize,
    modelName: "Internship",
    tableName: "internships",
  }
);

module.exports = Internship;
