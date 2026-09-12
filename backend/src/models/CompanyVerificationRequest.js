const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");
const { VERIFICATION_STATUSES } = require("../utils/constants");

class CompanyVerificationRequest extends Model {}

CompanyVerificationRequest.init(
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
    legalName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    registrationNumber: {
      type: DataTypes.STRING,
      allowNull: true, // e.g. NINEA / RCCM
    },
    taxId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    contactEmail: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    contactPhone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: VERIFICATION_STATUSES.PENDING,
      validate: { isIn: [Object.values(VERIFICATION_STATUSES)] },
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    reviewedByUserId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: "CompanyVerificationRequest",
    tableName: "company_verification_requests",
    indexes: [
      { fields: ["company_id"] },
      { fields: ["status"] },
    ],
  }
);

module.exports = CompanyVerificationRequest;
