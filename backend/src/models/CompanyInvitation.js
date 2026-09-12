const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");
const { COMPANY_ROLES, INVITATION_STATUSES } = require("../utils/constants");

class CompanyInvitation extends Model {}

CompanyInvitation.init(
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
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { isEmail: true },
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: COMPANY_ROLES.RECRUITER,
      validate: { isIn: [Object.values(COMPANY_ROLES)] },
    },
    token: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: INVITATION_STATUSES.PENDING,
      validate: { isIn: [Object.values(INVITATION_STATUSES)] },
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    invitedByUserId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "CompanyInvitation",
    tableName: "company_invitations",
    indexes: [
      { unique: true, fields: ["token"] },
      { fields: ["company_id"] },
      { fields: ["email"] },
      { fields: ["status"] },
    ],
  }
);

module.exports = CompanyInvitation;
