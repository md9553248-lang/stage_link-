const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class CompanyLocation extends Model {}

CompanyLocation.init(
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
    city: { type: DataTypes.STRING, allowNull: false },
    region: { type: DataTypes.STRING, allowNull: false },
    country: { type: DataTypes.STRING, allowNull: false, defaultValue: "Sénégal" },
    address: { type: DataTypes.STRING, allowNull: true },
    isHeadquarters: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  {
    sequelize,
    modelName: "CompanyLocation",
    tableName: "company_locations",
    indexes: [
      { fields: ["company_id"] },
    ],
  }
);

module.exports = CompanyLocation;
