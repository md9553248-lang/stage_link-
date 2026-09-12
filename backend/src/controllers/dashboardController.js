const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const { getCandidateDashboard, getCompanyDashboard, getAdminDashboard } = require("../services/dashboardService");

const getCandidate = asyncHandler(async (req, res) => {
  const data = await getCandidateDashboard(req.user.id, req.query.period);
  return sendSuccess(res, { message: "Tableau de bord candidat", data });
});

const getCompany = asyncHandler(async (req, res) => {
  if (!req.company) throw ApiError.badRequest("Profil entreprise introuvable");
  const data = await getCompanyDashboard(req.company.id, req.query.period);
  return sendSuccess(res, { message: "Tableau de bord entreprise", data });
});

const getAdmin = asyncHandler(async (req, res) => {
  const data = await getAdminDashboard(req.query.period);
  return sendSuccess(res, { message: "Tableau de bord administrateur", data });
});

module.exports = { getCandidate, getCompany, getAdmin };