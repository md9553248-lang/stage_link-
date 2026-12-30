const { Op } = require("sequelize");
const { Internship, CompanyProfile } = require("../../models");
const { INTERNSHIP_STATUSES } = require("../../utils/constants");
const { calculateMatch } = require("./matchingService");
const { DEFAULT_MIN_RECOMMENDATION_SCORE, DEFAULT_RECOMMENDATION_LIMIT } = require("../../config/matchWeights");
const COMPANY_PUBLIC_ATTRIBUTES = require("../../utils/companyPublicAttributes");

const SORTERS = {
  compatibility: (a, b) => b.score - a.score,
  recent: (a, b) => new Date(b.internship.createdAt) - new Date(a.internship.createdAt),
  deadline: (a, b) => {
    if (!a.internship.applicationDeadline) return 1;
    if (!b.internship.applicationDeadline) return -1;
    return new Date(a.internship.applicationDeadline) - new Date(b.internship.applicationDeadline);
  },
};

// Deliberately simple for V1 (see Phase 7 spec §19/20): score every
// currently-open internship in memory. Fine at today's data volume; the
// call is isolated behind this one function so a pre-computed/cached
// version can replace the body later without touching any controller.
async function getRecommendationsForStudent(studentProfile, query = {}) {
  const {
    minScore = DEFAULT_MIN_RECOMMENDATION_SCORE,
    domain, region, type, workMode,
    sort = "compatibility",
    limit = DEFAULT_RECOMMENDATION_LIMIT,
  } = query;

  const where = {
    status: INTERNSHIP_STATUSES.PUBLISHED,
    [Op.or]: [{ applicationDeadline: null }, { applicationDeadline: { [Op.gte]: new Date() } }],
  };
  if (domain) where.domain = domain;
  if (region) where.region = region;
  if (type) where.type = type;
  if (workMode) where.workMode = workMode;

  const internships = await Internship.findAll({
    where,
    include: [{ model: CompanyProfile, as: "company", attributes: COMPANY_PUBLIC_ATTRIBUTES }],
  });

  const scored = internships
    .map((internship) => ({ internship, ...calculateMatch(studentProfile, internship) }))
    .filter((r) => r.score >= Number(minScore));

  scored.sort(SORTERS[sort] || SORTERS.compatibility);

  return scored.slice(0, Number(limit));
}

module.exports = { getRecommendationsForStudent };
