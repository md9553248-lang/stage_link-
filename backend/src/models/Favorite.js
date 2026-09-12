const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class Favorite extends Model {}

Favorite.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    studentId: { type: DataTypes.UUID, allowNull: false },
    internshipId: { type: DataTypes.UUID, allowNull: false },
  },
  {
    sequelize,
    modelName: "Favorite",
    tableName: "favorites",
    indexes: [{ unique: true, fields: ["student_id", "internship_id"] }],
  }
);

module.exports = Favorite;
