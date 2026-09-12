const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class CompanyProfile extends Model {}

CompanyProfile.init(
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
    name: { type: DataTypes.STRING, allowNull: false },
    slug: { type: DataTypes.STRING, allowNull: true, unique: true },
    slogan: { type: DataTypes.STRING, allowNull: true },
    phone: { type: DataTypes.STRING, allowNull: true },
    email: { type: DataTypes.STRING, allowNull: true },
    sector: { type: DataTypes.STRING, allowNull: true },
    location: { type: DataTypes.STRING, allowNull: true }, // Main location / headquarters
    address: { type: DataTypes.TEXT, allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    logoUrl: { type: DataTypes.STRING, allowNull: true },
    website: { type: DataTypes.STRING, allowNull: true },
    size: { type: DataTypes.STRING, allowNull: true },
    foundedYear: { type: DataTypes.INTEGER, allowNull: true },

    // Social networks
    linkedinUrl: { type: DataTypes.STRING, allowNull: true },
    twitterUrl: { type: DataTypes.STRING, allowNull: true },
    facebookUrl: { type: DataTypes.STRING, allowNull: true },

    // Verification system
    verificationStatus: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "UNVERIFIED",
    },
    verifiedAt: { type: DataTypes.DATE, allowNull: true },
    rejectionReason: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize,
    modelName: "CompanyProfile",
    tableName: "company_profiles",
    indexes: [
      { fields: ["slug"] },
      { fields: ["verification_status"] },
    ],
  }
);

module.exports = CompanyProfile;
