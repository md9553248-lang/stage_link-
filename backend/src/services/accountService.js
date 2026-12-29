const crypto = require("crypto");
const { Op } = require("sequelize");
const { AccountToken, User, sequelize } = require("../models");
const ApiError = require("../utils/ApiError");
const { hashPassword } = require("../utils/password");
const { sendMail } = require("./mailService");
const env = require("../config/env");

const TYPES = { VERIFY: "VERIFY_EMAIL", RESET: "RESET_PASSWORD" };
const hash = (token) => crypto.createHash("sha256").update(token).digest("hex");

async function createToken(userId, type, hours) {
  const token = crypto.randomBytes(32).toString("hex");
  await AccountToken.destroy({ where: { userId, type } });
  await AccountToken.create({ userId, type, tokenHash: hash(token), expiresAt: new Date(Date.now() + hours * 3600000) });
  return token;
}

// Supprime le jeton en le consommant : il ne sert qu'une fois.
async function consumeToken(token, type, transaction) {
  const where = { tokenHash: hash(String(token || "")), type, expiresAt: { [Op.gt]: new Date() } };
  const record = await AccountToken.findOne({ where, transaction });
  if (!record || !(await AccountToken.destroy({ where: { id: record.id }, transaction }))) {
    throw ApiError.badRequest("Ce lien est invalide ou a expiré.");
  }
  return record.userId;
}

async function sendVerification(user) {
  const token = await createToken(user.id, TYPES.VERIFY, 48);
  await sendMail({
    to: user.email,
    subject: "StageLink : confirmez votre adresse e-mail",
    text: `Bienvenue sur StageLink !\n\nConfirmez votre adresse (lien valable 48 h) :\n${env.clientUrl}/verifier-email/${token}`,
  });
}

async function requestPasswordReset(email) {
  const user = await User.findOne({ where: { email } });
  if (!user || !user.isActive) return;
  const token = await createToken(user.id, TYPES.RESET, 1);
  await sendMail({
    to: user.email,
    subject: "StageLink : réinitialisez votre mot de passe",
    text: `Choisissez un nouveau mot de passe (lien valable 1 h) :\n${env.clientUrl}/reinitialiser/${token}\n\nSi vous n'avez rien demandé, ignorez ce message.`,
  });
}

async function resetPassword(token, password) {
  const passwordHash = await hashPassword(password);
  await sequelize.transaction(async (transaction) => {
    const userId = await consumeToken(token, TYPES.RESET, transaction);
    // Le lien reçu prouve aussi que l'adresse appartient à la personne.
    const user = await User.findByPk(userId, { transaction });
    user.passwordHash = passwordHash;
    user.passwordChangedAt = new Date();
    user.emailVerifiedAt = user.emailVerifiedAt || new Date();
    await user.save({ transaction });
  });
}

async function verifyEmail(token) {
  const userId = await consumeToken(token, TYPES.VERIFY);
  await User.update({ emailVerifiedAt: new Date() }, { where: { id: userId } });
}

module.exports = { sendVerification, requestPasswordReset, resetPassword, verifyEmail };
