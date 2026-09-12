const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const authService = require("../services/authService");
const { ROLES } = require("../utils/constants");
const { StudentProfile, CompanyProfile } = require("../models");
const { FULL_INCLUDE } = require("../services/studentProfileService");

const register = asyncHandler(async (req, res) => {
  const { accountType } = req.body;

  if (accountType === ROLES.STUDENT) {
    const { token, user, profile } = await authService.registerStudent(req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: "Student account created successfully",
      data: { token, user, profile },
    });
  }

  if (accountType === ROLES.COMPANY) {
    const { token, user, profile } = await authService.registerCompany(req.body);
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
    profile = await CompanyProfile.findOne({ where: { userId: user.id } });
  }

  return sendSuccess(res, { message: "Current user", data: { user, profile } });
});

module.exports = { register, login, me };
