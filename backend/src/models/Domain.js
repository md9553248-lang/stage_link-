const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class Domain extends Model {}

Domain.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    slug: { type: DataTypes.STRING, allowNull: false, unique: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    // Lucide icon name or emoji for frontend display
    icon: { type: DataTypes.STRING, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    // Display order in selectors
    displayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  {
    sequelize,
    modelName: "Domain",
    tableName: "domains",
    indexes: [
      { unique: true, fields: ["slug"] },
      { fields: ["is_active"] },
    ],
  }
);

module.exports = Domain;
