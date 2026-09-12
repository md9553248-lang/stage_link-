const { Op } = require("sequelize");
const { Internship, CompanyProfile } = require("../models");
const { INTERNSHIP_STATUSES } = require("../utils/constants");
const env = require("../config/env");

const SORTABLE_FIELDS = {
  recent: [["createdAt", "DESC"]],
  oldest: [["createdAt", "ASC"]],
  duration: [["duration", "ASC"]],
  title: [["title", "ASC"]],
};

// Postgres supports case-insensitive ILIKE; MySQL's LIKE is already
// case-insensitive by default collation, so we switch operators by dialect
// rather than relying on Op.iLike existing (it's always defined as a
// symbol — only using it against MySQL actually fails at query time).
const textSearchOp = env.db.dialect === "postgres" ? Op.iLike : Op.like;

async function searchInternships(query) {
  const {
    search, region, domain, type, duration, workMode, companyId,
    page = 1, limit = 10, sort = "recent",
  } = query;

  const where = { status: INTERNSHIP_STATUSES.PUBLISHED };

  if (search) {
    where[Op.or] = [
      { title: { [textSearchOp]: `%${search}%` } },
      { description: { [textSearchOp]: `%${search}%` } },
    ];
  }
  if (region) where.region = region;
  if (domain) where.domain = domain;
  if (type) where.type = type;
  if (duration) where.duration = duration;
  if (workMode) where.workMode = workMode;
  if (companyId) where.companyId = companyId;

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 50);
  const offset = (pageNum - 1) * limitNum;

  const { rows, count } = await Internship.findAndCountAll({
    where,
    include: [{ model: CompanyProfile, as: "company", attributes: ["id", "name", "logoUrl", "sector", "location"] }],
    order: SORTABLE_FIELDS[sort] || SORTABLE_FIELDS.recent,
    limit: limitNum,
    offset,
  });

  return {
    data: rows,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: count,
      pages: Math.ceil(count / limitNum) || 0,
    },
  };
}

module.exports = { searchInternships };
