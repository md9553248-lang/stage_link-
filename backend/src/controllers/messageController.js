const { Op } = require("sequelize");
const { Application, Message, Notification, StudentProfile, CompanyProfile, Internship } = require("../models");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const { ROLES, APPLICATION_STATUSES, NOTIFICATION_TYPES } = require("../utils/constants");
const { getCompanyContext, canRecruit } = require("../utils/companyContext");

const PAGE_SIZE = 50;
const otherSide = (side) => (side === "STUDENT" ? "COMPANY" : "STUDENT");

const INCLUDE = [
  { model: StudentProfile, as: "student", attributes: ["id", "userId", "firstName", "lastName"] },
  { model: CompanyProfile, as: "company", attributes: ["id", "userId", "name"] },
  { model: Internship, as: "internship", attributes: ["id", "title"] },
];

// Qui suis-je dans les conversations ? L'admin n'y a volontairement pas accès.
async function getViewer(user) {
  if (user.role === ROLES.STUDENT) {
    const profile = await StudentProfile.findOne({ where: { userId: user.id } });
    if (!profile) throw ApiError.forbidden("Profil étudiant introuvable");
    return { side: "STUDENT", where: { studentId: profile.id }, canReply: true };
  }
  if (user.role === ROLES.COMPANY) {
    const context = await getCompanyContext(user.id);
    if (!context) throw ApiError.forbidden("Entreprise introuvable");
    return { side: "COMPANY", where: { companyId: context.company.id }, canReply: canRecruit(context) };
  }
  throw ApiError.forbidden("La messagerie est réservée aux étudiants et aux entreprises");
}

// Une candidature d'autrui répond « introuvable », pour ne pas révéler qu'elle existe.
async function findConversation(req) {
  const viewer = await getViewer(req.user);
  const application = await Application.findOne({
    where: { id: req.params.id, ...viewer.where },
    include: INCLUDE,
  });
  if (!application) throw ApiError.notFound("Conversation introuvable");
  const withdrawn = application.status === APPLICATION_STATUSES.WITHDRAWN;
  return { viewer, application, canWrite: viewer.canReply && !withdrawn, withdrawn };
}

function describe(application, side) {
  const { student, company, internship } = application;
  return {
    applicationId: application.id,
    title: internship?.title || "Demande de stage spontanée",
    name: side === "STUDENT" ? company?.name : `${student?.firstName || ""} ${student?.lastName || ""}`.trim(),
  };
}

const present = (message, viewerSide) => ({
  id: message.id,
  body: message.body,
  createdAt: message.createdAt,
  readAt: message.readAt,
  mine: message.senderSide === viewerSide,
});

const listConversations = asyncHandler(async (req, res) => {
  const viewer = await getViewer(req.user);
  const applications = await Application.findAll({ where: viewer.where, include: INCLUDE });
  const byId = new Map(applications.map((a) => [a.id, a]));
  const messages = await Message.findAll({
    where: { applicationId: [...byId.keys()] },
    order: [["createdAt", "DESC"]],
  });

  const conversations = new Map();
  for (const message of messages) {
    let item = conversations.get(message.applicationId);
    if (!item) {
      item = {
        ...describe(byId.get(message.applicationId), viewer.side),
        lastMessage: message.body.slice(0, 120),
        lastAt: message.createdAt,
        unread: 0,
      };
      conversations.set(message.applicationId, item);
    }
    if (message.senderSide !== viewer.side && !message.readAt) item.unread += 1;
  }
  return sendSuccess(res, { message: "Conversations", data: [...conversations.values()] });
});

const unreadCount = asyncHandler(async (req, res) => {
  const viewer = await getViewer(req.user);
  const count = await Message.count({
    where: { senderSide: otherSide(viewer.side), readAt: null },
    include: [{ model: Application, as: "application", where: viewer.where, attributes: [], required: true }],
  });
  return sendSuccess(res, { message: "Messages non lus", data: { count } });
});

// Les plus récents d'abord ; « before » permet de remonter l'historique.
const getConversation = asyncHandler(async (req, res) => {
  const { viewer, application, canWrite, withdrawn } = await findConversation(req);
  const where = { applicationId: application.id };
  const before = new Date(req.query.before || "");
  if (!Number.isNaN(before.getTime())) where.createdAt = { [Op.lt]: before };

  const rows = await Message.findAll({ where, order: [["createdAt", "DESC"]], limit: PAGE_SIZE + 1 });
  return sendSuccess(res, {
    message: "Conversation",
    data: {
      ...describe(application, viewer.side),
      canWrite,
      withdrawn,
      hasMore: rows.length > PAGE_SIZE,
      messages: rows.slice(0, PAGE_SIZE).reverse().map((m) => present(m, viewer.side)),
    },
  });
});

const sendMessage = asyncHandler(async (req, res) => {
  const { viewer, application, canWrite } = await findConversation(req);
  if (!canWrite) throw ApiError.forbidden("Vous ne pouvez pas écrire dans cette conversation");

  const pending = await Message.count({
    where: { applicationId: application.id, senderSide: viewer.side, readAt: null },
  });
  const message = await Message.create({
    applicationId: application.id,
    senderUserId: req.user.id,
    senderSide: viewer.side,
    body: req.body.body,
  });

  // Une seule notification tant que le destinataire n'a pas lu.
  if (pending === 0) {
    const toCompany = viewer.side === "STUDENT";
    const { name } = describe(application, otherSide(viewer.side));
    await Notification.create({
      userId: toCompany ? application.company.userId : application.student.userId,
      type: NOTIFICATION_TYPES.NEW_MESSAGE,
      message: `Nouveau message de ${name}`.slice(0, 250),
      relatedId: application.id,
    });
  }
  return sendSuccess(res, { statusCode: 201, message: "Message envoyé", data: present(message, viewer.side) });
});

const markRead = asyncHandler(async (req, res) => {
  const { viewer, application } = await findConversation(req);
  // Un membre en lecture seule ne marque pas « lu » à la place des recruteurs.
  if (viewer.canReply) {
    await Message.update(
      { readAt: new Date() },
      { where: { applicationId: application.id, senderSide: otherSide(viewer.side), readAt: null } }
    );
  }
  return sendSuccess(res, { message: "Messages lus" });
});

module.exports = { listConversations, unreadCount, getConversation, sendMessage, markRead };
