const { sequelize, User, StudentProfile, CompanyProfile } = require("../models");
const ApiError = require("../utils/ApiError");
const { hashPassword, comparePassword } = require("../utils/password");
const { signToken } = require("../utils/jwt");
const { ROLES } = require("../utils/constants");

async function registerStudent({ email, password, firstName, lastName, phone, school, program, level, region }) {
  const existing = await User.findOne({ where: { email } });
  if (existing) throw ApiError.conflict("An account with this email already exists");

  const passwordHash = await hashPassword(password);

  const result = await sequelize.transaction(async (t) => {
    const user = await User.create({ email, passwordHash, role: ROLES.STUDENT }, { transaction: t });
    const profile = await StudentProfile.create(
      { userId: user.id, firstName, lastName, phone, school, program, level, region },
      { transaction: t }
    );
    return { user, profile };
  });

  const token = signToken({ userId: result.user.id, role: ROLES.STUDENT });
  return { token, user: sanitizeUser(result.user), profile: result.profile };
}

async function registerCompany({ email, password, name, phone, sector, location, description }) {
  const existing = await User.findOne({ where: { email } });
  if (existing) throw ApiError.conflict("An account with this email already exists");

  const passwordHash = await hashPassword(password);

  const result = await sequelize.transaction(async (t) => {
    const user = await User.create({ email, passwordHash, role: ROLES.COMPANY }, { transaction: t });
    const profile = await CompanyProfile.create(
      { userId: user.id, name, phone, sector, location, description },
      { transaction: t }
    );
    return { user, profile };
  });

  const token = signToken({ userId: result.user.id, role: ROLES.COMPANY });
  return { token, user: sanitizeUser(result.user), profile: result.profile };
}

async function login({ email, password }) {
  const user = await User.findOne({ where: { email } });
  if (!user || !user.isActive) throw ApiError.unauthorized("Invalid email or password");

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) throw ApiError.unauthorized("Invalid email or password");

  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken({ userId: user.id, role: user.role });
  return { token, user: sanitizeUser(user) };
}

function sanitizeUser(user) {
  const plain = user.toJSON ? user.toJSON() : user;
  delete plain.passwordHash;
  return plain;
}

module.exports = { registerStudent, registerCompany, login, sanitizeUser };
