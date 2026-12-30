const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");
const { INTERVIEW_PRACTICE_STATUSES } = require("../utils/constants");

class InterviewPracticeSession extends Model {}

InterviewPracticeSession.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: false },
    domainId: { type: DataTypes.UUID, allowNull: true },
    domainNameSnapshot: { type: DataTypes.STRING, allowNull: true },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: INTERVIEW_PRACTICE_STATUSES.IN_PROGRESS,
      validate: { isIn: [Object.values(INTERVIEW_PRACTICE_STATUSES)] },
    },
    completedAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize,
    modelName: "InterviewPracticeSession",
    tableName: "interview_practice_sessions",
    indexes: [
      { fields: ["student_id", "created_at"] },
      { fields: ["domain_id"] },
      { fields: ["status"] },
    ],
  }
);

module.exports = InterviewPracticeSession;
