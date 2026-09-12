const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

// Global skill catalogue — skills are not locked to a single domain.
// "Communication" can appear in Marketing, Santé, Commerce, etc.
// This table drives the autocomplete in SkillsSection and PostJob.
class Skill extends Model {}

Skill.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    slug: { type: DataTypes.STRING, allowNull: false, unique: true },
    // TECHNIQUE | PROFESSIONNELLE | LINGUISTIQUE | OUTIL | AUTRE
    category: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "TECHNIQUE",
      validate: { isIn: [["TECHNIQUE", "PROFESSIONNELLE", "LINGUISTIQUE", "OUTIL", "AUTRE"]] },
    },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  {
    sequelize,
    modelName: "Skill",
    tableName: "skills",
    indexes: [
      { unique: true, fields: ["slug"] },
      { fields: ["category"] },
      { fields: ["is_active"] },
    ],
  }
);

module.exports = Skill;
