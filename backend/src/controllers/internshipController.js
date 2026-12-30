const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const { Internship, CompanyProfile, StudentProfile } = require("../models");
const internshipService = require("../services/internshipService");
const { ROLES, INTERNSHIP_STATUSES } = require("../utils/constants");
const { calculateMatch } = require("../services/matching/matchingService");
const { getFullProfile, FULL_INCLUDE } = require("../services/studentProfileService");
const { rankCandidatesForInternships } = require("../services/matching/companyMatchingService");

const { getCompanyContext, canRecruit } = require("../utils/companyContext");
const COMPANY_PUBLIC_ATTRIBUTES = require("../utils/companyPublicAttributes");

const listInternships = asyncHandler(async (req, res) => {
  const { data, pagination } = await internshipService.searchInternships(req.query);
  return sendSuccess(res, { message: "Internships", data, pagination });
});

// GET /internships/mine — the authenticated company's own internships,
// including drafts/closed ones, used by its dashboard. Not part of the
// public search (which only ever returns PUBLISHED internships).
const listMyInternships = asyncHandler(async (req, res) => {
  if (req.user.role !== ROLES.COMPANY) throw ApiError.forbidden("Only companies can access this resource");

  const companyProfile = (await getCompanyContext(req.user.id))?.company;
  if (!companyProfile) return sendSuccess(res, { message: "My internships", data: [] });

  const internships = await Internship.findAll({
    where: { companyId: companyProfile.id },
    order: [["createdAt", "DESC"]],
  });

  return sendSuccess(res, { message: "My internships", data: internships });
});

const getInternship = asyncHandler(async (req, res) => {
  const internship = await Internship.findByPk(req.params.id, {
    include: [{ model: CompanyProfile, as: "company", attributes: COMPANY_PUBLIC_ATTRIBUTES }],
  });
  if (!internship) throw ApiError.notFound("Internship not found");
  if (internship.status === INTERNSHIP_STATUSES.DRAFT) {
    const isAdmin = req.user?.role === ROLES.ADMIN;
    const context = req.user?.role === ROLES.COMPANY ? await getCompanyContext(req.user.id) : null;
    if (!isAdmin && context?.company.id !== internship.companyId) {
      throw ApiError.notFound("Internship not found");
    }
  }
  return sendSuccess(res, { message: "Internship", data: internship });
});

const createInternship = asyncHandler(async (req, res) => {
  const context = req.user.role === ROLES.COMPANY ? await getCompanyContext(req.user.id) : null;
  if (!context) throw ApiError.badRequest("Complete your company profile before publishing an offer");
  if (!canRecruit(context)) throw ApiError.forbidden("Votre rôle permet uniquement la consultation");
  const companyProfile = context.company;

  const internship = await Internship.create({
    ...pickInternshipFields(req.body),
    companyId: companyProfile.id,
    status: req.body.status || INTERNSHIP_STATUSES.PUBLISHED,
  });

  return sendSuccess(res, { statusCode: 201, message: "Internship created", data: internship });
});

const updateInternship = asyncHandler(async (req, res) => {
  const internship = await Internship.findByPk(req.params.id);
  if (!internship) throw ApiError.notFound("Internship not found");

  await assertOwnership(req, internship);

  Object.assign(internship, pickInternshipFields(req.body));
  if (req.body.status) internship.status = req.body.status;
  await internship.save();

  return sendSuccess(res, { message: "Internship updated", data: internship });
});

const deleteInternship = asyncHandler(async (req, res) => {
  const internship = await Internship.findByPk(req.params.id);
  if (!internship) throw ApiError.notFound("Internship not found");

  await assertOwnership(req, internship);

  await internship.destroy();
  return sendSuccess(res, { message: "Internship deleted" });
});

async function assertOwnership(req, internship) {
  if (req.user.role === ROLES.ADMIN) return;
  if (req.user.role !== ROLES.COMPANY) throw ApiError.forbidden("Only companies can manage internships");

  const context = await getCompanyContext(req.user.id);
  if (!context || context.company.id !== internship.companyId) {
    throw ApiError.forbidden("You can only manage your own internships");
  }
  if (req.method !== "GET" && !canRecruit(context)) {
    throw ApiError.forbidden("Votre rôle permet uniquement la consultation");
  }
}

function pickInternshipFields(body) {
  const fields = [
    "title", "description", "missions", "skillsRequired", "skillsNiceToHave",
    "benefits", "region", "domain", "type", "workMode", "duration", "applicationDeadline",
    "requiredLevel", "minExperienceMonths",
  ];
  return fields.reduce((acc, field) => {
    if (body[field] !== undefined) acc[field] = body[field];
    return acc;
  }, {});
}

// GET /internships/:id/match — the authenticated student's compatibility
// score against one specific internship, with a full breakdown.
const getMatch = asyncHandler(async (req, res) => {
  if (req.user.role !== ROLES.STUDENT) throw ApiError.forbidden("Only students can request a match score");

  const internship = await Internship.findByPk(req.params.id, {
    include: [{ model: CompanyProfile, as: "company", attributes: COMPANY_PUBLIC_ATTRIBUTES }],
  });
  if (!internship || internship.status === INTERNSHIP_STATUSES.DRAFT) throw ApiError.notFound("Internship not found");

  const studentProfile = await StudentProfile.findOne({ where: { userId: req.user.id }, include: FULL_INCLUDE });
  if (!studentProfile) throw ApiError.badRequest("Complete your student profile to see a match score");

  const match = calculateMatch(studentProfile, internship);
  return sendSuccess(res, { message: "Match score", data: match });
});

// GET /internships/:id/candidates/matching — for the owning company:
// every student profile ranked by compatibility with this internship.
// Sensitive fields (phone, date of birth) are stripped, same rule as the
// public student profile endpoint.
const getMatchingCandidates = asyncHandler(async (req, res) => {
  const internship = await Internship.findByPk(req.params.id);
  if (!internship) throw ApiError.notFound("Internship not found");
  await assertOwnership(req, internship);

  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50);

  const ranked = await rankCandidatesForInternships([internship], limit);

  return sendSuccess(res, { message: "Matching candidates", data: ranked });
});

module.exports = {
  listInternships, listMyInternships, getInternship, createInternship, updateInternship, deleteInternship,
  getMatch, getMatchingCandidates,
};
