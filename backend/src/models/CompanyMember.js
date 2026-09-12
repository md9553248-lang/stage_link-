const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");
const { COMPANY_ROLES } = require("../utils/constants");

class CompanyMember extends Model {}

CompanyMember.init(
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
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: COMPANY_ROLES.MEMBER,
      validate: { isIn: [Object.values(COMPANY_ROLES)] },
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    modelName: "CompanyMember",
    tableName: "company_members",
    indexes: [
      { unique: true, fields: ["company_id", "user_id"] },
      { fields: ["company_id"] },
      { fields: ["user_id"] },
    ],
  }
);

module.exports = CompanyMember;
