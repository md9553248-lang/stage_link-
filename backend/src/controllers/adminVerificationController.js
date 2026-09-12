const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const service = require("../services/adminVerificationService");

const list = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Number.parseInt(req.query.limit, 10) || 20, 50);
  const result = await service.listVerificationRequests({ page, limit, status: req.query.status });
  return sendSuccess(res, { message: "Demandes de vérification", data: result.rows, pagination: result.pagination });
});

const getOne = asyncHandler(async (req, res) => {
  const request = await service.getVerificationRequest(req.params.id);
  if (!request) throw ApiError.notFound("Demande de vérification introuvable");
  return sendSuccess(res, { message: "Demande de vérification", data: request });
});

module.exports = { list, getOne };