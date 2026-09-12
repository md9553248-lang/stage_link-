const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class Certification extends Model {}

Certification.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    organization: { type: DataTypes.STRING, allowNull: true },
    issueDate: { type: DataTypes.DATEONLY, allowNull: true },
    expiryDate: { type: DataTypes.DATEONLY, allowNull: true },
    verificationUrl: { type: DataTypes.STRING, allowNull: true },
    documentUrl: { type: DataTypes.STRING, allowNull: true },
  },
  { sequelize, modelName: "Certification", tableName: "certifications" }
);

module.exports = Certification;
