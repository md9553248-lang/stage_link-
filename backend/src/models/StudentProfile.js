const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class StudentProfile extends Model {}

StudentProfile.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
    },
    firstName: { type: DataTypes.STRING, allowNull: false },
    lastName: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: true },
    professionalTitle: { type: DataTypes.STRING, allowNull: true }, // e.g. "Étudiant en développement web"
    photoUrl: { type: DataTypes.STRING, allowNull: true },
    photoFileName: { type: DataTypes.STRING, allowNull: true },
    school: { type: DataTypes.STRING, allowNull: true },
    program: { type: DataTypes.STRING, allowNull: true },
    level: { type: DataTypes.STRING, allowNull: true }, // e.g. "Licence 2"
    city: { type: DataTypes.STRING, allowNull: true },
    region: { type: DataTypes.STRING, allowNull: true },
    country: { type: DataTypes.STRING, allowNull: false, defaultValue: "Sénégal" },
    dateOfBirth: { type: DataTypes.DATEONLY, allowNull: true },
    bio: { type: DataTypes.TEXT, allowNull: true },

    // CV metadata — a student has exactly one CV on file at a time, so this
    // stays on the profile itself rather than a separate documents table.
    cvUrl: { type: DataTypes.STRING, allowNull: true },
    cvFileName: { type: DataTypes.STRING, allowNull: true },
    cvUploadedAt: { type: DataTypes.DATE, allowNull: true },

    // Professional links
    linkedinUrl: { type: DataTypes.STRING, allowNull: true },
    githubUrl: { type: DataTypes.STRING, allowNull: true },
    portfolioUrl: { type: DataTypes.STRING, allowNull: true },

    // Multi-domain fields (Phase 10) — nullable so existing profiles stay valid.
    domainId: { type: DataTypes.UUID, allowNull: true },
    specializationId: { type: DataTypes.UUID, allowNull: true },

    profileCompletion: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  {
    sequelize,
    modelName: "StudentProfile",
    tableName: "student_profiles",
  }
);

module.exports = StudentProfile;
