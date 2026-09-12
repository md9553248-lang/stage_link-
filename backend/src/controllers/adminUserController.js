const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const { User } = require("../models");
const { listUsers, getUserById } = require("../services/adminUserService");

const list = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Number.parseInt(req.query.limit, 10) || 20, 50);
  const data = await listUsers({
    page,
    limit,
    search: req.query.search?.trim(),
    role: req.query.role,
    isActive: req.query.isActive === undefined || req.query.isActive === ""
      ? undefined
      : req.query.isActive === "true",
  });
  return sendSuccess(res, { message: "Utilisateurs", data: data.rows, pagination: data.pagination });
});

const getOne = asyncHandler(async (req, res) => {
  const user = await getUserById(req.params.id);
  if (!user) throw ApiError.notFound("Utilisateur introuvable");
  return sendSuccess(res, { message: "Utilisateur", data: user });
});

const updateStatus = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) throw ApiError.notFound("Utilisateur introuvable");
  if (user.id === req.user.id && req.body.isActive === false) {
    throw ApiError.badRequest("Un administrateur ne peut pas désactiver son propre compte");
  }

  user.isActive = req.body.isActive;
  await user.save();
  const updated = await getUserById(user.id);
  return sendSuccess(res, { message: user.isActive ? "Compte réactivé" : "Compte désactivé", data: updated });
});

module.exports = { list, getOne, updateStatus };