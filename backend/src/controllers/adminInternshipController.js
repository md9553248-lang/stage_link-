const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const service = require("../services/adminInternshipService");

const list = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Number.parseInt(req.query.limit, 10) || 20, 50);
  const result = await service.listInternships({
    page,
    limit,
    search: req.query.search?.trim(),
    status: req.query.status,
    companyId: req.query.companyId,
  });
  return sendSuccess(res, { message: "Offres", data: result.rows, pagination: result.pagination });
});

const getOne = asyncHandler(async (req, res) => {
  const internship = await service.getInternship(req.params.id);
  if (!internship) throw ApiError.notFound("Offre introuvable");
  return sendSuccess(res, { message: "Offre", data: internship });
});

const updateStatus = asyncHandler(async (req, res) => {
  const internship = await service.updateInternshipStatus(req.params.id, req.body.status);
  if (!internship) throw ApiError.notFound("Offre introuvable");
  return sendSuccess(res, { message: "Statut de l'offre mis à jour", data: internship });
});

module.exports = { list, getOne, updateStatus };