const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class Specialization extends Model {}

Specialization.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    domainId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    name: { type: DataTypes.STRING, allowNull: false },
    slug: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    displayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  {
    sequelize,
    modelName: "Specialization",
    tableName: "specializations",
    indexes: [
      { unique: true, fields: ["domain_id", "slug"] },
      { fields: ["domain_id"] },
      { fields: ["is_active"] },
    ],
  }
);

module.exports = Specialization;
