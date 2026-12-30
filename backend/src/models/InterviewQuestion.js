const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");
const { INTERVIEW_QUESTION_TYPES } = require("../utils/constants");

class InterviewQuestion extends Model {}

InterviewQuestion.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: INTERVIEW_QUESTION_TYPES.FREQUENT,
      validate: { isIn: [Object.values(INTERVIEW_QUESTION_TYPES)] },
    },
    seedKey: { type: DataTypes.STRING(80), allowNull: true, unique: true },
    domainId: { type: DataTypes.UUID, allowNull: true },
    question: { type: DataTypes.STRING(1000), allowNull: false },
    advice: { type: DataTypes.TEXT, allowNull: false },
    displayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  {
    sequelize,
    modelName: "InterviewQuestion",
    tableName: "interview_questions",
    indexes: [
      { fields: ["type", "is_active", "display_order"] },
      { fields: ["domain_id", "is_active", "display_order"] },
    ],
  }
);

module.exports = InterviewQuestion;
