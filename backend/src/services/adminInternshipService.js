const { Op } = require("sequelize");
const { CompanyProfile, Internship } = require("../models");
const { INTERNSHIP_STATUSES } = require("../utils/constants");
const env = require("../config/env");

const textSearchOp = env.db.dialect === "postgres" ? Op.iLike : Op.like;

async function listInternships({ page = 1, limit = 20, search, status, companyId }) {
  const where = {};
  if (status) where.status = status;
  if (companyId) where.companyId = companyId;
  if (search) {
    where[Op.or] = [
      { title: { [textSearchOp]: `%${search}%` } },
      { domain: { [textSearchOp]: `%${search}%` } },
      { region: { [textSearchOp]: `%${search}%` } },
    ];
  }
  const { rows, count } = await Internship.findAndCountAll({
    where,
    include: [{ model: CompanyProfile, as: "company", attributes: ["id", "name", "slug", "verificationStatus"] }],
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });
  return { rows, pagination: { page, limit, total: count, pages: Math.ceil(count / limit) || 0 } };
}

async function getInternship(id) {
  return Internship.findByPk(id, {
    include: [{ model: CompanyProfile, as: "company", attributes: ["id", "name", "slug", "logoUrl", "verificationStatus"] }],
  });
}

async function updateInternshipStatus(id, status) {
  const internship = await Internship.findByPk(id);
  if (!internship) return null;
  internship.status = status;
  await internship.save();
  return getInternship(id);
}

module.exports = { listInternships, getInternship, updateInternshipStatus, INTERNSHIP_STATUSES };