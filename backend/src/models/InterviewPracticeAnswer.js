const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class InterviewPracticeAnswer extends Model {}

const scoreField = () => ({
  type: DataTypes.INTEGER,
  allowNull: true,
  validate: { min: 1, max: 5 },
});

InterviewPracticeAnswer.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    sessionId: { type: DataTypes.UUID, allowNull: false },
    questionId: { type: DataTypes.UUID, allowNull: true },
    position: { type: DataTypes.INTEGER, allowNull: false },
    questionSnapshot: { type: DataTypes.TEXT, allowNull: false },
    adviceSnapshot: { type: DataTypes.TEXT, allowNull: false },
    answer: { type: DataTypes.TEXT, allowNull: true },
    clarityScore: scoreField(),
    relevanceScore: scoreField(),
    exampleScore: scoreField(),
    structureScore: scoreField(),
  },
  {
    sequelize,
    modelName: "InterviewPracticeAnswer",
    tableName: "interview_practice_answers",
    indexes: [
      { unique: true, fields: ["session_id", "position"] },
      { fields: ["question_id"] },
    ],
  }
);

module.exports = InterviewPracticeAnswer;
