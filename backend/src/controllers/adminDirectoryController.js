const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const directory = require("../services/adminDirectoryService");

const listStudents = asyncHandler(async (req, res) => {
  const result = await directory.listStudents({ page: req.query.page, limit: req.query.limit, search: req.query.search?.trim() });
  return sendSuccess(res, { message: "Étudiants", data: result.rows, pagination: result.pagination });
});

const getStudent = asyncHandler(async (req, res) => {
  const student = await directory.getStudent(req.params.id);
  if (!student) throw ApiError.notFound("Étudiant introuvable");
  return sendSuccess(res, { message: "Étudiant", data: student });
});

const listCompanies = asyncHandler(async (req, res) => {
  const result = await directory.listCompanies({
    page: req.query.page,
    limit: req.query.limit,
    search: req.query.search?.trim(),
    verificationStatus: req.query.verificationStatus,
  });
  return sendSuccess(res, { message: "Entreprises", data: result.rows, pagination: result.pagination });
});

const getCompany = asyncHandler(async (req, res) => {
  const company = await directory.getCompany(req.params.id);
  if (!company) throw ApiError.notFound("Entreprise introuvable");
  return sendSuccess(res, { message: "Entreprise", data: company });
});

module.exports = { listStudents, getStudent, listCompanies, getCompany };