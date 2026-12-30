const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class InternshipCertificate extends Model {}

InternshipCertificate.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    publicId: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, allowNull: false, unique: true },
    applicationId: { type: DataTypes.UUID, allowNull: false },
    studentId: { type: DataTypes.UUID, allowNull: false },
    companyId: { type: DataTypes.UUID, allowNull: false },
    issuerUserId: { type: DataTypes.UUID, allowNull: true },
    studentName: { type: DataTypes.STRING, allowNull: false },
    companyName: { type: DataTypes.STRING, allowNull: false },
    positionTitle: { type: DataTypes.STRING, allowNull: false },
    startDate: { type: DataTypes.DATEONLY, allowNull: false },
    endDate: { type: DataTypes.DATEONLY, allowNull: false },
    issuedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    revokedAt: { type: DataTypes.DATE, allowNull: true },
    revocationReason: { type: DataTypes.TEXT, allowNull: true },
    revokedByUserId: { type: DataTypes.UUID, allowNull: true },
  },
  {
    sequelize,
    modelName: "InternshipCertificate",
    tableName: "internship_certificates",
    indexes: [
      { fields: ["application_id"] },
      { fields: ["company_id"] },
      { fields: ["student_id"] },
    ],
  }
);

module.exports = InternshipCertificate;
