const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");
const { VERIFICATION_DOC_TYPES, VERIFICATION_DOC_STATUSES } = require("../utils/constants");

class CompanyVerificationDocument extends Model {}

CompanyVerificationDocument.init(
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
    verificationRequestId: {
      type: DataTypes.UUID,
      allowNull: true, // Nullable initially until request is formally submitted
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: VERIFICATION_DOC_TYPES.REGISTRATION_DOCUMENT,
      validate: { isIn: [Object.values(VERIFICATION_DOC_TYPES)] },
    },
    filePath: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    fileName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    fileSize: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    mimeType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: VERIFICATION_DOC_STATUSES.PENDING,
      validate: { isIn: [Object.values(VERIFICATION_DOC_STATUSES)] },
    },
  },
  {
    sequelize,
    modelName: "CompanyVerificationDocument",
    tableName: "company_verification_documents",
    indexes: [
      { fields: ["company_id"] },
      { fields: ["verification_request_id"] },
    ],
  }
);

module.exports = CompanyVerificationDocument;
