const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class CompanyDomain extends Model {}

CompanyDomain.init(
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
    domainId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "CompanyDomain",
    tableName: "company_domains",
    indexes: [
      { unique: true, fields: ["company_id", "domain_id"] },
      { fields: ["company_id"] },
      { fields: ["domain_id"] },
    ],
  }
);

module.exports = CompanyDomain;
