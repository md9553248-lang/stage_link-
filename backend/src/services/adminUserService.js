const { Op } = require("sequelize");
const { User, StudentProfile, CompanyProfile } = require("../models");
const env = require("../config/env");

const USER_ATTRIBUTES = ["id", "email", "role", "isActive", "lastLoginAt", "createdAt", "updatedAt"];
const textSearchOp = env.db.dialect === "postgres" ? Op.iLike : Op.like;

const PROFILE_INCLUDES = [
  {
    model: StudentProfile,
    as: "studentProfile",
    attributes: ["id", "firstName", "lastName", "professionalTitle", "school", "program", "level", "domainId"],
    required: false,
  },
  {
    model: CompanyProfile,
    as: "companyProfile",
    attributes: ["id", "name", "slug", "verificationStatus"],
    required: false,
  },
];

function buildUserWhere({ search, role, isActive }) {
  const where = {};
  if (role) where.role = role;
  if (isActive !== undefined) where.isActive = isActive;
  if (search) {
    where[Op.or] = [
      { email: { [textSearchOp]: `%${search}%` } },
      { "$studentProfile.first_name$": { [textSearchOp]: `%${search}%` } },
      { "$studentProfile.last_name$": { [textSearchOp]: `%${search}%` } },
      { "$companyProfile.name$": { [textSearchOp]: `%${search}%` } },
    ];
  }
  return where;
}

async function listUsers({ page = 1, limit = 20, search, role, isActive }) {
  const { rows, count } = await User.findAndCountAll({
    attributes: USER_ATTRIBUTES,
    where: buildUserWhere({ search, role, isActive }),
    include: PROFILE_INCLUDES,
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });
  return {
    rows,
    pagination: { page, limit, total: count, pages: Math.ceil(count / limit) || 0 },
  };
}

async function getUserById(id) {
  return User.findByPk(id, { attributes: USER_ATTRIBUTES, include: PROFILE_INCLUDES });
}

module.exports = { listUsers, getUserById };