const { Op } = require("sequelize");
const {
  CompanyProfile,
  Domain,
  Education,
  Experience,
  Internship,
  StudentProfile,
  StudentSkill,
  User,
} = require("../models");
const env = require("../config/env");

const textSearchOp = env.db.dialect === "postgres" ? Op.iLike : Op.like;

function paginate(pageValue, limitValue) {
  const page = Math.max(Number.parseInt(pageValue, 10) || 1, 1);
  const limit = Math.min(Number.parseInt(limitValue, 10) || 20, 50);
  return { page, limit, offset: (page - 1) * limit };
}

async function listStudents({ page: pageValue, limit: limitValue, search }) {
  const { page, limit, offset } = paginate(pageValue, limitValue);
  const where = {};
  if (search) {
    where[Op.or] = [
      { firstName: { [textSearchOp]: `%${search}%` } },
      { lastName: { [textSearchOp]: `%${search}%` } },
      { professionalTitle: { [textSearchOp]: `%${search}%` } },
      { program: { [textSearchOp]: `%${search}%` } },
    ];
  }
  const { rows, count } = await StudentProfile.findAndCountAll({
    where,
    attributes: ["id", "userId", "firstName", "lastName", "professionalTitle", "school", "program", "level", "city", "region", "profileCompletion"],
    include: [
      { model: Domain, as: "domain", attributes: ["id", "name", "slug"] },
      { model: User, as: "user", attributes: ["email", "isActive", "createdAt"] },
    ],
    order: [["createdAt", "DESC"]],
    limit,
    offset,
    distinct: true,
  });
  return { rows, pagination: { page, limit, total: count, pages: Math.ceil(count / limit) || 0 } };
}

async function getStudent(id) {
  return StudentProfile.findByPk(id, {
    attributes: ["id", "userId", "firstName", "lastName", "professionalTitle", "school", "program", "level", "city", "region", "country", "bio", "linkedinUrl", "githubUrl", "portfolioUrl", "profileCompletion"],
    include: [
      { model: Domain, as: "domain", attributes: ["id", "name", "slug"] },
      { model: Education, as: "educations", attributes: { exclude: ["studentId"] } },
      { model: Experience, as: "experiences", attributes: { exclude: ["studentId"] } },
      { model: StudentSkill, as: "skills", attributes: { exclude: ["studentId"] } },
      { model: User, as: "user", attributes: ["email", "isActive", "createdAt"] },
    ],
  });
}

async function listCompanies({ page: pageValue, limit: limitValue, search, verificationStatus }) {
  const { page, limit, offset } = paginate(pageValue, limitValue);
  const where = {};
  if (verificationStatus) where.verificationStatus = verificationStatus;
  if (search) {
    where[Op.or] = [
      { name: { [textSearchOp]: `%${search}%` } },
      { slug: { [textSearchOp]: `%${search}%` } },
      { sector: { [textSearchOp]: `%${search}%` } },
      { location: { [textSearchOp]: `%${search}%` } },
    ];
  }
  const { rows, count } = await CompanyProfile.findAndCountAll({
    where,
    attributes: ["id", "userId", "name", "slug", "logoUrl", "sector", "location", "size", "verificationStatus", "createdAt"],
    include: [{ model: User, as: "user", attributes: ["email", "isActive"] }],
    order: [["createdAt", "DESC"]],
    limit,
    offset,
    distinct: true,
  });
  return { rows, pagination: { page, limit, total: count, pages: Math.ceil(count / limit) || 0 } };
}

async function getCompany(id) {
  return CompanyProfile.findByPk(id, {
    attributes: { exclude: ["phone", "address", "rejectionReason"] },
    include: [
      { model: User, as: "user", attributes: ["email", "isActive", "createdAt"] },
      { model: Domain, as: "domains", through: { attributes: [] }, attributes: ["id", "name", "slug"] },
      { model: Internship, as: "internships", attributes: ["id", "title", "region", "domain", "type", "status", "applicationDeadline", "createdAt"], order: [["createdAt", "DESC"]] },
    ],
  });
}

module.exports = { listStudents, getStudent, listCompanies, getCompany };