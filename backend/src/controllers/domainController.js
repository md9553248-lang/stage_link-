const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const { Domain, Specialization } = require("../models");

// GET /domains — list all active domains, ordered by displayOrder
const listDomains = asyncHandler(async (req, res) => {
  const domains = await Domain.findAll({
    where: { isActive: true },
    order: [["displayOrder", "ASC"]],
    attributes: ["id", "name", "slug", "icon", "description", "displayOrder"],
  });
  return sendSuccess(res, { message: "Domains", data: domains });
});

// GET /domains/:id — single domain detail
const getDomain = asyncHandler(async (req, res) => {
  const domain = await Domain.findOne({
    where: { id: req.params.id, isActive: true },
    attributes: ["id", "name", "slug", "icon", "description", "displayOrder"],
  });
  if (!domain) throw ApiError.notFound("Domain not found");
  return sendSuccess(res, { message: "Domain", data: domain });
});

// GET /domains/:id/specializations — all active specializations for a domain
const getDomainSpecializations = asyncHandler(async (req, res) => {
  const domain = await Domain.findOne({ where: { id: req.params.id, isActive: true } });
  if (!domain) throw ApiError.notFound("Domain not found");

  const specializations = await Specialization.findAll({
    where: { domainId: domain.id, isActive: true },
    order: [["displayOrder", "ASC"]],
    attributes: ["id", "name", "slug", "description", "displayOrder"],
  });
  return sendSuccess(res, { message: "Specializations", data: specializations });
});

// GET /specializations/:id — single specialization detail
const getSpecialization = asyncHandler(async (req, res) => {
  const spec = await Specialization.findOne({
    where: { id: req.params.id, isActive: true },
    include: [{ model: Domain, as: "domain", attributes: ["id", "name", "slug"] }],
  });
  if (!spec) throw ApiError.notFound("Specialization not found");
  return sendSuccess(res, { message: "Specialization", data: spec });
});

module.exports = { listDomains, getDomain, getDomainSpecializations, getSpecialization };
