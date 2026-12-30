const { Op } = require("sequelize");
const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const { Domain, InterviewQuestion } = require("../models");
const { INTERVIEW_QUESTION_TYPES } = require("../utils/constants");
const env = require("../config/env");

const textSearchOp = env.db.dialect === "postgres" ? Op.iLike : Op.like;

function serializeQuestion(question) {
  const data = question.toJSON();
  return {
    id: data.id,
    type: data.type,
    domainId: data.domainId,
    domain: data.domain || null,
    question: data.question,
    advice: data.advice,
    displayOrder: data.displayOrder,
    isActive: data.isActive,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

async function resolveDomain(type, domainId) {
  if (type === INTERVIEW_QUESTION_TYPES.FREQUENT) return null;
  const domain = await Domain.findOne({ where: { id: domainId, isActive: true } });
  if (!domain) throw ApiError.badRequest("Le domaine sélectionné est introuvable ou inactif");
  return domain.id;
}

const list = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Number.parseInt(req.query.limit, 10) || 20, 50);
  const where = {};
  if (req.query.type) where.type = req.query.type;
  if (req.query.domainId) where.domainId = req.query.domainId;
  if (req.query.isActive !== undefined) where.isActive = req.query.isActive;
  if (req.query.search) {
    where[Op.or] = [
      { question: { [textSearchOp]: `%${req.query.search}%` } },
      { advice: { [textSearchOp]: `%${req.query.search}%` } },
    ];
  }

  const { rows, count } = await InterviewQuestion.findAndCountAll({
    where,
    include: [{ model: Domain, as: "domain", attributes: ["id", "name"], required: false }],
    order: [["type", "ASC"], ["displayOrder", "ASC"], ["createdAt", "ASC"]],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });
  return sendSuccess(res, {
    message: "Questions d'entretien",
    data: rows.map(serializeQuestion),
    pagination: { page, limit, total: count, pages: Math.ceil(count / limit) || 0 },
  });
});

const create = asyncHandler(async (req, res) => {
  const domainId = await resolveDomain(req.body.type, req.body.domainId);
  const question = await InterviewQuestion.create({
    type: req.body.type,
    domainId,
    question: req.body.question,
    advice: req.body.advice,
    displayOrder: req.body.displayOrder,
    isActive: req.body.isActive,
  });
  const data = await InterviewQuestion.findByPk(question.id, {
    include: [{ model: Domain, as: "domain", attributes: ["id", "name"], required: false }],
  });
  return sendSuccess(res, { statusCode: 201, message: "Question créée", data: serializeQuestion(data) });
});

const update = asyncHandler(async (req, res) => {
  const question = await InterviewQuestion.findByPk(req.params.id);
  if (!question) throw ApiError.notFound("Question introuvable");
  const domainId = await resolveDomain(req.body.type, req.body.domainId);

  question.type = req.body.type;
  question.domainId = domainId;
  question.question = req.body.question;
  question.advice = req.body.advice;
  question.displayOrder = req.body.displayOrder;
  question.isActive = req.body.isActive;
  await question.save();

  const data = await InterviewQuestion.findByPk(question.id, {
    include: [{ model: Domain, as: "domain", attributes: ["id", "name"], required: false }],
  });
  return sendSuccess(res, { message: "Question mise à jour", data: serializeQuestion(data) });
});

const setActive = asyncHandler(async (req, res) => {
  const question = await InterviewQuestion.findByPk(req.params.id);
  if (!question) throw ApiError.notFound("Question introuvable");
  if (req.body.isActive && question.type === INTERVIEW_QUESTION_TYPES.DOMAIN) {
    const domain = await Domain.findOne({ where: { id: question.domainId, isActive: true } });
    if (!domain) throw ApiError.badRequest("Impossible d'activer une question liée à un domaine inactif");
  }

  question.isActive = req.body.isActive;
  await question.save();
  const data = await InterviewQuestion.findByPk(question.id, {
    include: [{ model: Domain, as: "domain", attributes: ["id", "name"], required: false }],
  });
  return sendSuccess(res, { message: "Statut de la question mis à jour", data: serializeQuestion(data) });
});

module.exports = { list, create, update, setActive };
