const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const accountService = require("../services/accountService");
const authService = require("../services/authService");
const { ROLES } = require("../utils/constants");
const { StudentProfile } = require("../models");
const { getCompanyContext } = require("../utils/companyContext");
const { FULL_INCLUDE } = require("../services/studentProfileService");

const register = asyncHandler(async (req, res) => {
  const { accountType } = req.body;

  if (accountType === ROLES.STUDENT) {
    const { token, user, profile } = await authService.registerStudent(req.body);
    accountService.sendVerification(user).catch((err) => console.error(err.message));
    return sendSuccess(res, {
      statusCode: 201,
      message: "Student account created successfully",
      data: { token, user, profile },
    });
  }

  if (accountType === ROLES.COMPANY) {
    const { token, user, profile } = await authService.registerCompany(req.body);
    accountService.sendVerification(user).catch((err) => console.error(err.message));
    return sendSuccess(res, {
      statusCode: 201,
      message: "Company account created successfully",
      data: { token, user, profile },
    });
  }

  throw ApiError.badRequest("accountType must be STUDENT or COMPANY");
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { token, user } = await authService.login({ email, password });
  return sendSuccess(res, { message: "Login successful", data: { token, user } });
});

const me = asyncHandler(async (req, res) => {
  const user = req.user;
  let profile = null;

  if (user.role === ROLES.STUDENT) {
    profile = await StudentProfile.findOne({ where: { userId: user.id }, include: FULL_INCLUDE });
  } else if (user.role === ROLES.COMPANY) {
    profile = (await getCompanyContext(user.id))?.company || null;
  }

  return sendSuccess(res, { message: "Current user", data: { user, profile } });
});

const forgotPassword = asyncHandler(async (req, res) => {
  // Réponse identique que le compte existe ou non, sans attendre l'envoi.
  accountService.requestPasswordReset(req.body.email).catch((err) => console.error(err.message));
  return sendSuccess(res, { message: "Si un compte existe pour cette adresse, un e-mail vient d'être envoyé." });
});

const resetPassword = asyncHandler(async (req, res) => {
  await accountService.resetPassword(req.body.token, req.body.password);
  return sendSuccess(res, { message: "Mot de passe modifié. Vous pouvez vous connecter." });
});

const verifyEmail = asyncHandler(async (req, res) => {
  await accountService.verifyEmail(req.body.token);
  return sendSuccess(res, { message: "Adresse e-mail confirmée." });
});

const resendVerification = asyncHandler(async (req, res) => {
  if (!req.user.emailVerifiedAt) await accountService.sendVerification(req.user);
  return sendSuccess(res, { message: "E-mail de confirmation envoyé." });
});

module.exports = { register, login, me, forgotPassword, resetPassword, verifyEmail, resendVerification };
