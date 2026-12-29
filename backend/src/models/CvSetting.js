const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

// Personnalisation du CV. Les informations elles-mêmes restent dans le profil.
class CvSetting extends Model {}

CvSetting.init(
  {
    studentId: { type: DataTypes.UUID, primaryKey: true },
    // Texte JSON : le type JSON est lu différemment par MariaDB et MySQL.
    options: {
      type: DataTypes.TEXT,
      allowNull: false,
      get() {
        try {
          return JSON.parse(this.getDataValue("options"));
        } catch {
          return {};
        }
      },
      set(value) {
        this.setDataValue("options", JSON.stringify(value));
      },
    },
  },
  { sequelize, modelName: "CvSetting", tableName: "cv_settings" }
);

module.exports = CvSetting;
