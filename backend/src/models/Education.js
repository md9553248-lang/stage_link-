const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class Education extends Model {}

Education.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: false },
    institution: { type: DataTypes.STRING, allowNull: false },
    degree: { type: DataTypes.STRING, allowNull: true },
    fieldOfStudy: { type: DataTypes.STRING, allowNull: true },
    level: { type: DataTypes.STRING, allowNull: true }, // e.g. "Licence 3"
    startDate: { type: DataTypes.DATEONLY, allowNull: true },
    endDate: { type: DataTypes.DATEONLY, allowNull: true },
    current: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    description: { type: DataTypes.TEXT, allowNull: true },
  },
  { sequelize, modelName: "Education", tableName: "educations" }
);

module.exports = Education;
