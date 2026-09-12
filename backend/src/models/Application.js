const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");
const { APPLICATION_STATUSES, APPLICATION_TYPES, INTERNSHIP_TYPES, WORK_MODES } = require("../utils/constants");

class Application extends Model {}

Application.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    studentId: { type: DataTypes.UUID, allowNull: false },
    companyId: { type: DataTypes.UUID, allowNull: false },
    // Null for a spontaneous request — set for a classic offer application.
    internshipId: { type: DataTypes.UUID, allowNull: true },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: APPLICATION_TYPES.JOB_OFFER,
      validate: { isIn: [Object.values(APPLICATION_TYPES)] },
    },

    // Spontaneous-request-only fields — what the student is looking for,
    // since there is no Internship record to read this from.
    desiredPosition: { type: DataTypes.STRING, allowNull: true },
    desiredDomain: { type: DataTypes.STRING, allowNull: true },
    desiredType: { type: DataTypes.STRING, allowNull: true, validate: { isIn: [[...Object.values(INTERNSHIP_TYPES), null]] } },
    desiredStartDate: { type: DataTypes.DATEONLY, allowNull: true },
    desiredDuration: { type: DataTypes.STRING, allowNull: true },
    desiredWorkMode: { type: DataTypes.STRING, allowNull: true, validate: { isIn: [[...Object.values(WORK_MODES), null]] } },

    cvUrl: { type: DataTypes.STRING, allowNull: true },
    coverLetter: { type: DataTypes.TEXT, allowNull: true },
    message: { type: DataTypes.TEXT, allowNull: true },

    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: APPLICATION_STATUSES.PENDING,
      validate: { isIn: [Object.values(APPLICATION_STATUSES)] },
    },
    rejectionReason: { type: DataTypes.STRING, allowNull: true },
    viewedAt: { type: DataTypes.DATE, allowNull: true },

    // Interview proposal — a lightweight scheduling slot, not a full
    // calendar system (per spec §21: "ne pas créer un système de
    // calendrier complexe").
    interviewDate: { type: DataTypes.DATEONLY, allowNull: true },
    interviewTime: { type: DataTypes.STRING, allowNull: true }, // e.g. "10:00"
    interviewMode: { type: DataTypes.STRING, allowNull: true },
    interviewLocation: { type: DataTypes.STRING, allowNull: true }, // room, address, or video link
    interviewMessage: { type: DataTypes.TEXT, allowNull: true },
    interviewResponse: { type: DataTypes.STRING, allowNull: true }, // PENDING | ACCEPTED | DECLINED
  },
  {
    sequelize,
    modelName: "Application",
    tableName: "applications",
    indexes: [
      // A student may only apply once to a given internship offer. NULL
      // internship_id values (spontaneous requests) are never considered
      // equal by Postgres/MySQL, so this never blocks spontaneous requests.
      { unique: true, fields: ["student_id", "internship_id"] },
      { fields: ["student_id"] },
      { fields: ["company_id"] },
      { fields: ["status"] },
      { fields: ["created_at"] },
    ],
  }
);

module.exports = Application;
