const { Op, fn, col } = require("sequelize");
const ApiError = require("../utils/ApiError");
const {
  Application,
  ApplicationStatusHistory,
  CompanyProfile,
  CompanyVerificationRequest,
  Internship,
  Notification,
  StudentProfile,
  StudentSkill,
  Experience,
  Education,
  User,
} = require("../models");
const { APPLICATION_STATUSES, APPLICATION_TYPES, INTERNSHIP_STATUSES, VERIFICATION_STATUSES } = require("../utils/constants");
const { rankCandidatesForInternships } = require("./matching/companyMatchingService");

const PERIOD_DAYS = Object.freeze({ "7d": 7, "30d": 30, "6m": 180, "12m": 365 });

function getPeriodStart(period = "30d") {
  if (period && !PERIOD_DAYS[period]) throw ApiError.badRequest("Période invalide. Valeurs acceptées : 7d, 30d, 6m, 12m");
  const days = PERIOD_DAYS[period] || PERIOD_DAYS["30d"];
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days + 1);
  return { period: period || "30d", start };
}

function normalizeRows(rows) {
  return rows.map((row) => ({
    date: row.date,
    count: Number(row.count),
  }));
}

async function trend(where, idColumn, idValue, start) {
  const scopedWhere = { ...where, createdAt: { [Op.gte]: start } };
  if (idColumn) scopedWhere[idColumn] = idValue;
  const bucket = fn("DATE", col("created_at"));
  const rows = await Application.findAll({
    where: scopedWhere,
    attributes: [[bucket, "date"], [fn("COUNT", col("id")), "count"]],
    group: [bucket],
    order: [[bucket, "ASC"]],
    raw: true,
  });
  return normalizeRows(rows);
}

async function groupedStatuses(where) {
  const rows = await Application.findAll({
    where,
    attributes: ["status", [fn("COUNT", col("id")), "count"]],
    group: ["status"],
    raw: true,
  });
  return rows.map((row) => ({ status: row.status, count: Number(row.count) }));
}

async function recentStudentActivity(studentId, userId) {
  const [events, notifications] = await Promise.all([
    ApplicationStatusHistory.findAll({
      include: [{ model: Application, as: "application", where: { studentId }, attributes: ["id", "type"] }],
      order: [["createdAt", "DESC"]],
      limit: 8,
    }),
    Notification.findAll({ where: { userId }, order: [["createdAt", "DESC"]], limit: 8 }),
  ]);

  return [
    ...events.map((event) => ({
      id: `application-${event.id}`,
      type: event.status,
      label: event.note || event.status,
      createdAt: event.createdAt,
      relatedId: event.applicationId,
    })),
    ...notifications.map((notification) => ({
      id: `notification-${notification.id}`,
      type: notification.type,
      label: notification.message,
      createdAt: notification.createdAt,
      relatedId: notification.relatedId,
    })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8);
}

async function getProfileCompletion(profile) {
  const [skills, experiences, educations] = await Promise.all([
    StudentSkill.count({ where: { studentId: profile.id } }),
    Experience.count({ where: { studentId: profile.id } }),
    Education.count({ where: { studentId: profile.id } }),
  ]);
  const checks = [
    [Boolean(profile.firstName && profile.lastName), "Informations personnelles"],
    [Boolean(profile.school && profile.program && profile.level), "Formation"],
    [Boolean(profile.cvUrl), "CV"],
    [skills > 0, "Compétences"],
    [experiences > 0, "Expérience"],
    [educations > 0, "Parcours académique"],
    [Boolean(profile.bio), "Présentation"],
  ];
  const completed = checks.filter(([done]) => done).length;
  return {
    percentage: profile.profileCompletion || Math.round((completed / checks.length) * 100),
    missing: checks.filter(([done]) => !done).map(([, label]) => label),
  };
}

async function getCandidateDashboard(userId, periodValue) {
  const profile = await StudentProfile.findOne({ where: { userId } });
  if (!profile) {
    return { period: periodValue, stats: {}, statusBreakdown: [], applicationTrend: [], recentActivity: [], profileCompletion: { percentage: 0, missing: ["Profil"] }, recommendations: [] };
  }
  const { period, start } = getPeriodStart(periodValue);
  const base = { studentId: profile.id };
  const [total, pending, reviewing, interviews, accepted, rejected, spontaneous, statusBreakdown, applicationTrend, recentActivity, profileCompletion] = await Promise.all([
    Application.count({ where: base }),
    Application.count({ where: { ...base, status: APPLICATION_STATUSES.PENDING } }),
    Application.count({
      where: {
        ...base,
        status: [APPLICATION_STATUSES.REVIEWING, APPLICATION_STATUSES.PRESELECTED],
      },
    }),
    Application.count({ where: { ...base, status: APPLICATION_STATUSES.INTERVIEW } }),
    Application.count({ where: { ...base, status: APPLICATION_STATUSES.ACCEPTED } }),
    Application.count({ where: { ...base, status: APPLICATION_STATUSES.REJECTED } }),
    Application.count({ where: { ...base, type: APPLICATION_TYPES.SPONTANEOUS_REQUEST } }),
    groupedStatuses(base),
    trend({}, "studentId", profile.id, start),
    recentStudentActivity(profile.id, userId),
    getProfileCompletion(profile),
  ]);
  return { period, stats: { total, pending, reviewing, interviews, accepted, rejected, spontaneous }, statusBreakdown, applicationTrend, recentActivity, profileCompletion, recommendations: [] };
}

async function getCompanyDashboard(companyId, periodValue) {
  const { period, start } = getPeriodStart(periodValue);
  const base = { companyId };
  const [company, activeOffers, received, newApplications, spontaneous, interviews, accepted, statusBreakdown, applicationTrend, offerPerformance, activityOffers] = await Promise.all([
    CompanyProfile.findByPk(companyId),
    Internship.count({ where: { companyId, status: INTERNSHIP_STATUSES.PUBLISHED } }),
    Application.count({ where: base }),
    Application.count({ where: { ...base, createdAt: { [Op.gte]: start } } }),
    Application.count({ where: { ...base, type: APPLICATION_TYPES.SPONTANEOUS_REQUEST } }),
    Application.count({ where: { ...base, status: APPLICATION_STATUSES.INTERVIEW } }),
    Application.count({ where: { ...base, status: APPLICATION_STATUSES.ACCEPTED } }),
    groupedStatuses(base),
    trend({}, "companyId", companyId, start),
    Internship.findAll({
      where: { companyId },
      attributes: ["id", "title", "status", [fn("COUNT", col("applications.id")), "applicationCount"]],
      include: [{ model: Application, as: "applications", attributes: [] }],
      group: ["Internship.id"],
      order: [["createdAt", "DESC"]],
      limit: 8,
      subQuery: false,
    }),
    Internship.findAll({ where: { companyId, status: INTERNSHIP_STATUSES.PUBLISHED }, attributes: ["id", "title", "status"], order: [["createdAt", "DESC"]], limit: 5 }),
  ]);
  const [recentActivity, recommendedCandidates] = await Promise.all([
    recentCompanyActivity(companyId, company?.userId),
    rankCandidatesForInternships(activityOffers, 5),
  ]);
  return {
    period,
    stats: { activeOffers, received, newApplications, spontaneous, interviews, accepted },
    statusBreakdown,
    applicationTrend,
    offerPerformance: offerPerformance.map((offer) => ({ ...offer.toJSON(), applicationCount: Number(offer.get("applicationCount")) })),
    recentActivity,
    recommendedCandidates,
  };
}

async function recentCompanyActivity(companyId, userId) {
  const [events, notifications] = await Promise.all([
    ApplicationStatusHistory.findAll({
      include: [{ model: Application, as: "application", where: { companyId }, attributes: ["id", "type", "status"] }],
      order: [["createdAt", "DESC"]],
      limit: 10,
    }),
    userId ? Notification.findAll({ where: { userId }, order: [["createdAt", "DESC"]], limit: 10 }) : [],
  ]);
  return [
    ...events.map((event) => ({ id: `application-${event.id}`, type: event.status, label: event.note || event.status, createdAt: event.createdAt, relatedId: event.applicationId })),
    ...notifications.map((notification) => ({ id: `notification-${notification.id}`, type: notification.type, label: notification.message, createdAt: notification.createdAt, relatedId: notification.relatedId })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);
}

async function getAdminDashboard(periodValue) {
  const { period, start } = getPeriodStart(periodValue);
  const [users, candidates, companies, verifiedCompanies, activeOffers, applications, newUsers, pendingVerifications, applicationTrend, statusBreakdown, recentActivity] = await Promise.all([
    User.count(),
    StudentProfile.count(),
    CompanyProfile.count(),
    CompanyProfile.count({ where: { verificationStatus: VERIFICATION_STATUSES.VERIFIED } }),
    Internship.count({ where: { status: INTERNSHIP_STATUSES.PUBLISHED } }),
    Application.count(),
    User.count({ where: { createdAt: { [Op.gte]: start } } }),
    CompanyVerificationRequest.count({ where: { status: VERIFICATION_STATUSES.PENDING } }),
    trend({}, null, null, start),
    groupedStatuses({}),
    recentAdminActivity(),
  ]);
  return {
    period,
    stats: { users, candidates, companies, verifiedCompanies, activeOffers, applications, newUsers, pendingVerifications },
    alerts: { pendingVerifications },
    applicationTrend,
    statusBreakdown,
    recentActivity,
  };
}

async function recentAdminActivity() {
  const [users, internships, applicationEvents, verificationRequests] = await Promise.all([
    User.findAll({ attributes: ["id", "role", "createdAt"], order: [["createdAt", "DESC"]], limit: 5 }),
    Internship.findAll({ attributes: ["id", "title", "createdAt"], order: [["createdAt", "DESC"]], limit: 5 }),
    ApplicationStatusHistory.findAll({
      attributes: ["id", "status", "note", "createdAt"],
      order: [["createdAt", "DESC"]],
      limit: 10,
    }),
    CompanyVerificationRequest.findAll({ attributes: ["id", "createdAt"], order: [["createdAt", "DESC"]], limit: 5 }),
  ]);

  return [
    ...users.map((user) => ({
      id: `user-${user.id}`,
      label: `Nouveau compte ${user.role === "STUDENT" ? "étudiant" : user.role === "COMPANY" ? "entreprise" : "administrateur"}`,
      createdAt: user.createdAt,
    })),
    ...internships.map((internship) => ({
      id: `internship-${internship.id}`,
      label: `Nouvelle offre créée : ${internship.title}`,
      createdAt: internship.createdAt,
    })),
    ...applicationEvents.map((event) => ({
      id: `application-${event.id}`,
      label: event.note || `Candidature : ${event.status}`,
      createdAt: event.createdAt,
    })),
    ...verificationRequests.map((request) => ({
      id: `verification-${request.id}`,
      label: "Demande de vérification déposée",
      createdAt: request.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);
}

module.exports = { getCandidateDashboard, getCompanyDashboard, getAdminDashboard };