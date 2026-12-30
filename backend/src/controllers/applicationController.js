const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const { Op } = require("sequelize");
const {
  Application, ApplicationNote, Internship, StudentProfile, StudentSkill, CompanyProfile,
  ApplicationStatusHistory, User,
} = require("../models");
const { ROLES, APPLICATION_STATUSES, APPLICATION_TYPES, NOTIFICATION_TYPES, INTERVIEW_RESPONSES, INTERNSHIP_STATUSES } = require("../utils/constants");
const { calculateMatch } = require("../services/matching/matchingService");
const { FULL_INCLUDE } = require("../services/studentProfileService");
const { recordEvent, notifyStudentOfEvent } = require("../services/applicationLifecycleService");
const { Notification } = require("../models");

const { getCompanyContext, canRecruit } = require("../utils/companyContext");
const { sendCv } = require("../utils/cvAccess");

const STUDENT_INCLUDE = { model: StudentProfile, as: "student", include: FULL_INCLUDE };
const INTERNSHIP_INCLUDE = { model: Internship, as: "internship", include: [{ model: CompanyProfile, as: "company" }] };
const COMPANY_INCLUDE = { model: CompanyProfile, as: "company" };
const HISTORY_INCLUDE = {
  model: ApplicationStatusHistory,
  as: "statusHistory",
  separate: true,
  order: [["createdAt", "ASC"]],
};

// Attaches a `matchScore` (0-100) to each application by running the real
// matching engine — never a client-side estimate. Spontaneous requests
// have no internship to score against, so their matchScore stays null;
// this is a known, documented limitation rather than a fabricated number.
function withMatchScore(application) {
  const plain = application.toJSON ? application.toJSON() : application;
  if (plain.student && plain.internship) {
    try {
      const match = calculateMatch(plain.student, plain.internship);
      plain.matchScore = match.score;
      plain.matchBreakdown = match.breakdown;
      plain.matchStrengths = match.strengths;
      plain.matchMissing = match.missing;
    } catch {
      plain.matchScore = null;
    }
  } else {
    plain.matchScore = null;
  }
  return plain;
}

// ── Create (both flavors) ───────────────────────────────────────────
const createApplication = asyncHandler(async (req, res) => {
  if (req.user.role !== ROLES.STUDENT) throw ApiError.forbidden("Only students can apply");

  const studentProfile = await StudentProfile.findOne({ where: { userId: req.user.id } });
  if (!studentProfile) throw ApiError.badRequest("Complete your student profile before applying");

  const { internshipId, coverLetter, message, useProfileCv } = req.body;
  const cvUrl = studentProfile.cvUrl;

  if (internshipId) {
    // ── Classic offer application ──
    const internship = await Internship.findByPk(internshipId);
    if (!internship || internship.status === INTERNSHIP_STATUSES.DRAFT) {
      throw ApiError.notFound("Internship not found");
    }
    if (internship.status !== INTERNSHIP_STATUSES.PUBLISHED) {
      throw ApiError.badRequest("Cette offre n'accepte plus de candidatures");
    }
    const deadline = internship.applicationDeadline;
    if (deadline && new Date(deadline).toISOString().slice(0, 10) < new Date().toISOString().slice(0, 10)) {
      throw ApiError.badRequest("La date limite de candidature est dépassée");
    }

    const existing = await Application.findOne({ where: { studentId: studentProfile.id, internshipId } });
    if (existing) throw ApiError.conflict("You have already applied to this internship");

    const application = await Application.create({
      studentId: studentProfile.id,
      companyId: internship.companyId,
      internshipId,
      type: APPLICATION_TYPES.JOB_OFFER,
      cvUrl,
      coverLetter,
      message,
      status: APPLICATION_STATUSES.PENDING,
    });
    await recordEvent(application, "CREATED", "Candidature envoyée", req.user.id);

    const company = await CompanyProfile.findByPk(internship.companyId);
    if (company) {
      await Notification.create({
        userId: company.userId,
        type: NOTIFICATION_TYPES.NEW_APPLICATION,
        message: `Nouvelle candidature reçue pour ${internship.title}.`,
        relatedId: application.id,
      });
    }

    return sendSuccess(res, { statusCode: 201, message: "Application submitted", data: application });
  }

  throw ApiError.badRequest("internshipId is required for an offer application (use POST /companies/:id/stage-requests for a spontaneous request)");
});

// ── Create a spontaneous request against a company (no internship) ──
const createSpontaneousRequest = asyncHandler(async (req, res) => {
  if (req.user.role !== ROLES.STUDENT) throw ApiError.forbidden("Only students can send a spontaneous request");

  const studentProfile = await StudentProfile.findOne({ where: { userId: req.user.id } });
  if (!studentProfile) throw ApiError.badRequest("Complete your student profile before applying");

  const company = await CompanyProfile.findByPk(req.params.companyId);
  if (!company) throw ApiError.notFound("Company not found");

  // A student can't have two active spontaneous requests to the same
  // company at once (rejected/withdrawn ones don't block a new attempt).
  const activeExisting = await Application.findOne({
    where: {
      studentId: studentProfile.id,
      companyId: company.id,
      type: APPLICATION_TYPES.SPONTANEOUS_REQUEST,
      status: [
        APPLICATION_STATUSES.PENDING,
        APPLICATION_STATUSES.REVIEWING,
        APPLICATION_STATUSES.PRESELECTED,
        APPLICATION_STATUSES.INTERVIEW,
      ],
    },
  });
  if (activeExisting) throw ApiError.conflict("You already have an active request with this company");

  const {
    desiredPosition, desiredDomain, desiredType, desiredStartDate, desiredDuration, desiredWorkMode,
    coverLetter, message, useProfileCv,
  } = req.body;
  const cvUrl = studentProfile.cvUrl;

  const application = await Application.create({
    studentId: studentProfile.id,
    companyId: company.id,
    internshipId: null,
    type: APPLICATION_TYPES.SPONTANEOUS_REQUEST,
    desiredPosition, desiredDomain, desiredType, desiredStartDate, desiredDuration, desiredWorkMode,
    cvUrl, coverLetter, message,
    status: APPLICATION_STATUSES.PENDING,
  });
  await recordEvent(application, "CREATED", "Demande spontanée envoyée", req.user.id);

  await Notification.create({
    userId: company.userId,
    type: NOTIFICATION_TYPES.NEW_SPONTANEOUS_REQUEST,
    message: `Nouvelle demande de stage spontanée reçue${desiredPosition ? ` pour ${desiredPosition}` : ""}.`,
    relatedId: application.id,
  });

  return sendSuccess(res, { statusCode: 201, message: "Spontaneous request sent", data: application });
});

// ── List (paginated, filterable) ────────────────────────────────────
const listApplications = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50);
  const offset = (page - 1) * limit;

  const where = {};
  if (req.query.status) where.status = req.query.status;
  if (req.query.type) where.type = req.query.type;
  if (req.query.search) {
    const terms = req.query.search.trim().split(/\s+/).filter(Boolean);
    const matchingStudents = await StudentProfile.findAll({
      attributes: ["id"],
      where: {
        [Op.and]: terms.map((term) => ({
          [Op.or]: [
            { firstName: { [Op.like]: `%${term}%` } },
            { lastName: { [Op.like]: `%${term}%` } },
            { "$skills.name$": { [Op.like]: `%${term}%` } },
          ],
        })),
      },
      include: [{ model: StudentSkill, as: "skills", attributes: [], required: false }],
    });
    where.studentId = { [Op.in]: matchingStudents.map((student) => student.id) };
  }

  if (req.user.role === ROLES.STUDENT) {
    const studentProfile = await StudentProfile.findOne({ where: { userId: req.user.id } });
    if (!studentProfile) return sendSuccess(res, { message: "Applications", data: [], pagination: emptyPagination(page, limit) });
    where.studentId = studentProfile.id;
  } else if (req.user.role === ROLES.COMPANY) {
    const companyProfile = (await getCompanyContext(req.user.id))?.company;
    if (!companyProfile) return sendSuccess(res, { message: "Applications", data: [], pagination: emptyPagination(page, limit) });
    where.companyId = companyProfile.id;
    if (req.query.internshipId) where.internshipId = req.query.internshipId;
  } else if (req.query.internshipId) {
    where.internshipId = req.query.internshipId;
  }
  // ADMIN: no extra filter — sees everything.

  const { rows, count } = await Application.findAndCountAll({
    where,
    include: [INTERNSHIP_INCLUDE, STUDENT_INCLUDE, COMPANY_INCLUDE],
    distinct: true,
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });

  return sendSuccess(res, {
    message: "Applications",
    data: rows.map(withMatchScore),
    pagination: { page, limit, total: count, pages: Math.ceil(count / limit) || 0 },
  });
});

function emptyPagination(page, limit) {
  return { page, limit, total: 0, pages: 0 };
}

// ── Detail (marks as viewed for the company, on first open) ────────
const getApplication = asyncHandler(async (req, res) => {
  const include = [INTERNSHIP_INCLUDE, STUDENT_INCLUDE, COMPANY_INCLUDE, {
    ...HISTORY_INCLUDE,
    include: [{
      model: User,
      as: "changedBy",
      attributes: req.user.role === ROLES.COMPANY || req.user.role === ROLES.ADMIN ? ["id", "email", "role"] : ["role"],
    }],
  }];
  if (req.user.role === ROLES.COMPANY || req.user.role === ROLES.ADMIN) {
    include.push({
      model: ApplicationNote,
      as: "internalNotes",
      separate: true,
      order: [["createdAt", "ASC"]],
      include: [{ model: User, as: "author", attributes: ["id", "email"] }],
    });
  }
  const application = await Application.findByPk(req.params.id, {
    include,
  });
  if (!application) throw ApiError.notFound("Application not found");

  await assertApplicationAccess(req, application);

  if (req.user.role === ROLES.COMPANY && !application.viewedAt) {
    application.viewedAt = new Date();
    await application.save();
    await recordEvent(application, "VIEWED", "Demande consultée par l'entreprise", req.user.id);
    await notifyStudentOfEvent(application, "VIEWED", application.company?.name);
    await application.reload({ include });
  }

  return sendSuccess(res, { message: "Application", data: withMatchScore(application) });
});

const addApplicationNote = asyncHandler(async (req, res) => {
  if (req.user.role !== ROLES.COMPANY && req.user.role !== ROLES.ADMIN) {
    throw ApiError.forbidden("Internal notes are only available to the recruiting company");
  }

  const application = await Application.findByPk(req.params.id);
  if (!application) throw ApiError.notFound("Application not found");
  await assertApplicationAccess(req, application);

  const note = await ApplicationNote.create({
    applicationId: application.id,
    authorUserId: req.user.id,
    content: req.body.content.trim(),
  });
  await note.reload({ include: [{ model: User, as: "author", attributes: ["id", "email"] }] });

  return sendSuccess(res, { statusCode: 201, message: "Internal note added", data: note });
});

// ── Generic status update (kept for backward compatibility with the
// existing frontend, which already calls PUT /applications/:id) ────
const updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByPk(req.params.id, { include: [INTERNSHIP_INCLUDE, COMPANY_INCLUDE] });
  if (!application) throw ApiError.notFound("Application not found");

  if (req.user.role !== ROLES.COMPANY && req.user.role !== ROLES.ADMIN) {
    throw ApiError.forbidden("Only the recruiting company can update an application's status");
  }
  await assertApplicationAccess(req, application);

  const { status, rejectionReason } = req.body;
  if (status && !Object.values(APPLICATION_STATUSES).includes(status)) {
    throw ApiError.badRequest("Invalid status value");
  }
  if (status === APPLICATION_STATUSES.WITHDRAWN) {
    throw ApiError.badRequest("Only students can withdraw an application");
  }

  const previousStatus = application.status;
  if (["ACCEPTED", "REJECTED"].includes(previousStatus) && status && status !== previousStatus) {
    throw ApiError.badRequest("An accepted or rejected application cannot be reopened");
  }
  if (status) application.status = status;
  if (rejectionReason !== undefined) application.rejectionReason = rejectionReason;
  await application.save();

  if (status && status !== previousStatus) {
    await recordEvent(application, status, rejectionReason || null, req.user.id, previousStatus);
    await notifyStudentOfEvent(application, status, application.company?.name);
  }

  return sendSuccess(res, { message: "Application updated", data: application });
});

// ── Explicit lifecycle actions (spec §25) — thin wrappers around the
// same status-change + history + notification logic as above. ──────
const markReviewing = asyncHandler(async (req, res) => transitionStatus(req, res, APPLICATION_STATUSES.REVIEWING));
const acceptApplication = asyncHandler(async (req, res) => transitionStatus(req, res, APPLICATION_STATUSES.ACCEPTED));
const rejectApplication = asyncHandler(async (req, res) =>
  transitionStatus(req, res, APPLICATION_STATUSES.REJECTED, req.body.reason)
);

async function transitionStatus(req, res, newStatus, reason = null) {
  const application = await Application.findByPk(req.params.id, { include: [COMPANY_INCLUDE] });
  if (!application) throw ApiError.notFound("Application not found");
  if (req.user.role !== ROLES.COMPANY && req.user.role !== ROLES.ADMIN) {
    throw ApiError.forbidden("Only the recruiting company can update an application's status");
  }
  await assertApplicationAccess(req, application);

  if (application.status === APPLICATION_STATUSES.WITHDRAWN) {
    throw ApiError.badRequest("This application was withdrawn by the student");
  }

  const previousStatus = application.status;
  if (["ACCEPTED", "REJECTED"].includes(previousStatus) && newStatus !== previousStatus) {
    throw ApiError.badRequest("An accepted or rejected application cannot be reopened");
  }
  application.status = newStatus;
  if (reason) application.rejectionReason = reason;
  await application.save();

  if (newStatus !== previousStatus) {
    await recordEvent(application, newStatus, reason, req.user.id, previousStatus);
    await notifyStudentOfEvent(application, newStatus, application.company?.name);
  }

  return sendSuccess(res, { message: "Application updated", data: application });
}

// ── Withdraw (student-only, own application, not already accepted) ──
const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByPk(req.params.id);
  if (!application) throw ApiError.notFound("Application not found");

  const studentProfile = await StudentProfile.findOne({ where: { userId: req.user.id } });
  if (!studentProfile || studentProfile.id !== application.studentId) {
    throw ApiError.forbidden("You can only withdraw your own applications");
  }
  if (application.status === APPLICATION_STATUSES.ACCEPTED) {
    throw ApiError.badRequest("An accepted application cannot be withdrawn");
  }
  if (application.status === APPLICATION_STATUSES.REJECTED) {
    throw ApiError.badRequest("A rejected application cannot be withdrawn");
  }
  if (application.status === APPLICATION_STATUSES.WITHDRAWN) {
    throw ApiError.badRequest("This application was already withdrawn");
  }

  const previousStatus = application.status;
  application.status = APPLICATION_STATUSES.WITHDRAWN;
  await application.save();
  await recordEvent(application, APPLICATION_STATUSES.WITHDRAWN, "Retirée par l'étudiant", req.user.id, previousStatus);

  return sendSuccess(res, { message: "Application withdrawn", data: application });
});

// ── Explicit "mark as viewed" action (spec §18/§25). Idempotent — GET
// /applications/:id already marks it as viewed automatically on the
// company's first open, so this mostly matters if the frontend wants a
// dedicated button without opening the full detail view. ──────────────
const markViewed = asyncHandler(async (req, res) => {
  const application = await Application.findByPk(req.params.id, { include: [COMPANY_INCLUDE] });
  if (!application) throw ApiError.notFound("Application not found");
  if (req.user.role !== ROLES.COMPANY && req.user.role !== ROLES.ADMIN) {
    throw ApiError.forbidden("Only the recruiting company can mark an application as viewed");
  }
  await assertApplicationAccess(req, application);

  if (!application.viewedAt) {
    application.viewedAt = new Date();
    await application.save();
    await recordEvent(application, "VIEWED", "Demande consultée par l'entreprise", req.user.id);
    await notifyStudentOfEvent(application, "VIEWED", application.company?.name);
  }

  return sendSuccess(res, { message: "Application marked as viewed", data: application });
});

// ── Propose an interview slot (company-only). Deliberately lightweight —
// a date/time/mode/location/message, not a calendar system. ──────────
const proposeInterview = asyncHandler(async (req, res) => {
  const application = await Application.findByPk(req.params.id, { include: [COMPANY_INCLUDE] });
  if (!application) throw ApiError.notFound("Application not found");
  if (req.user.role !== ROLES.COMPANY && req.user.role !== ROLES.ADMIN) {
    throw ApiError.forbidden("Only the recruiting company can propose an interview");
  }
  await assertApplicationAccess(req, application);

  if ([APPLICATION_STATUSES.ACCEPTED, APPLICATION_STATUSES.REJECTED, APPLICATION_STATUSES.WITHDRAWN].includes(application.status)) {
    throw ApiError.badRequest("Cannot propose an interview for an application that is already closed");
  }

  const previousStatus = application.status;
  const { date, time, mode, location, message } = req.body;
  application.status = APPLICATION_STATUSES.INTERVIEW;
  application.interviewDate = date || null;
  application.interviewTime = time || null;
  application.interviewMode = mode || null;
  application.interviewLocation = location || null;
  application.interviewMessage = message || null;
  application.interviewResponse = INTERVIEW_RESPONSES.PENDING;
  await application.save();

  const note = [date, time].filter(Boolean).join(" à ") || null;
  await recordEvent(application, APPLICATION_STATUSES.INTERVIEW, note, req.user.id, previousStatus);
  await notifyStudentOfEvent(application, APPLICATION_STATUSES.INTERVIEW, application.company?.name, note);

  return sendSuccess(res, { message: "Interview proposed", data: application });
});

// ── Student responds to a proposed interview slot ───────────────────
const respondToInterview = asyncHandler(async (req, res) => {
  const application = await Application.findByPk(req.params.id, { include: [COMPANY_INCLUDE] });
  if (!application) throw ApiError.notFound("Application not found");

  const studentProfile = await StudentProfile.findOne({ where: { userId: req.user.id } });
  if (!studentProfile || studentProfile.id !== application.studentId) {
    throw ApiError.forbidden("You can only respond to your own interview proposals");
  }
  if (application.status !== APPLICATION_STATUSES.INTERVIEW || !application.interviewResponse) {
    throw ApiError.badRequest("There is no pending interview proposal on this application");
  }

  const accepted = !!req.body.accepted;
  application.interviewResponse = accepted ? INTERVIEW_RESPONSES.ACCEPTED : INTERVIEW_RESPONSES.DECLINED;
  await application.save();

  const eventStatus = accepted ? "INTERVIEW_ACCEPTED" : "INTERVIEW_DECLINED";
  await recordEvent(
    application,
    eventStatus,
    accepted ? "Entretien accepté par l'étudiant" : "Entretien refusé par l'étudiant",
    req.user.id,
    application.status
  );

  const company = await CompanyProfile.findByPk(application.companyId);
  if (company) {
    await Notification.create({
      userId: company.userId,
      type: NOTIFICATION_TYPES.INTERVIEW_RESPONSE,
      message: accepted
        ? `L'étudiant a confirmé sa présence à l'entretien.`
        : `L'étudiant ne pourra pas se présenter à l'entretien proposé.`,
      relatedId: application.id,
    });
  }

  return sendSuccess(res, { message: "Interview response recorded", data: application });
});

async function assertApplicationAccess(req, application) {
  if (req.user.role === ROLES.ADMIN) return { role: ROLES.ADMIN };

  if (req.user.role === ROLES.STUDENT) {
    const studentProfile = await StudentProfile.findOne({ where: { userId: req.user.id } });
    if (!studentProfile || studentProfile.id !== application.studentId) {
      throw ApiError.forbidden("You can only access your own applications");
    }
    return null;
  }

  if (req.user.role === ROLES.COMPANY) {
    const context = await getCompanyContext(req.user.id);
    if (!context || context.company.id !== application.companyId) {
      throw ApiError.forbidden("You can only access applications sent to your own company");
    }
    // Un simple membre consulte mais ne décide pas.
    if (req.method !== "GET" && !canRecruit(context)) {
      throw ApiError.forbidden("Votre rôle permet uniquement la consultation");
    }
    return context;
  }
}

const downloadApplicationCv = asyncHandler(async (req, res) => {
  const application = await Application.findByPk(req.params.id, {
    include: [{ model: StudentProfile, as: "student" }],
  });
  if (!application) throw ApiError.notFound("Application not found");
  await assertApplicationAccess(req, application);
  if (req.user.role === ROLES.COMPANY && application.status === APPLICATION_STATUSES.WITHDRAWN) {
    throw ApiError.forbidden("La candidature a été retirée");
  }
  return sendCv(res, application.student, application.cvUrl);
});

module.exports = {
  downloadApplicationCv, addApplicationNote,
  createApplication, createSpontaneousRequest, listApplications, getApplication, updateApplication,
  markReviewing, acceptApplication, rejectApplication, withdrawApplication,
  markViewed, proposeInterview, respondToInterview,
};
