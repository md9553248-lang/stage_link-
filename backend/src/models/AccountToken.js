const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

// Liens à usage unique envoyés par e-mail. Seule l'empreinte du jeton est stockée.
class AccountToken extends Model {}

AccountToken.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false },
    type: { type: DataTypes.STRING, allowNull: false },
    tokenHash: { type: DataTypes.STRING(64), allowNull: false },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
  },
  { sequelize, modelName: "AccountToken", tableName: "account_tokens" }
);

module.exports = AccountToken;
