const { ApplicationStatusHistory, StudentProfile, Notification } = require("../models");
const { NOTIFICATION_TYPES } = require("../utils/constants");

// Every status change — and a couple of non-status events like "viewed" —
// goes through here so the timeline (ApplicationStatusHistory) and the
// notification that follows from it never drift out of sync with each
// other. Called by every controller action that mutates an application.
async function recordEvent(
  application,
  eventStatus,
  note = null,
  changedByUserId = null,
  previousStatus = null,
  transaction = null
) {
  await ApplicationStatusHistory.create({
    applicationId: application.id,
    status: eventStatus,
    previousStatus,
    changedByUserId,
    note,
  }, transaction ? { transaction } : undefined);
}

const STUDENT_NOTIFICATION_BY_EVENT = {
  VIEWED: { type: NOTIFICATION_TYPES.APPLICATION_VIEWED, message: (a) => `Votre ${a.label} chez ${a.companyName} a été consultée.` },
  REVIEWING: { type: NOTIFICATION_TYPES.APPLICATION_VIEWED, message: (a) => `Votre ${a.label} chez ${a.companyName} est en cours d'examen.` },
  PRESELECTED: { type: NOTIFICATION_TYPES.APPLICATION_VIEWED, message: (a) => `Votre ${a.label} chez ${a.companyName} est présélectionnée et en cours d'examen.` },
  INTERVIEW: {
    type: NOTIFICATION_TYPES.INTERVIEW_INVITATION,
    message: (a) => `🗓️ Entretien proposé par ${a.companyName}${a.detail ? ` — ${a.detail}` : ""}.`,
  },
  ACCEPTED: { type: NOTIFICATION_TYPES.APPLICATION_ACCEPTED, message: (a) => `🎉 Votre ${a.label} auprès de ${a.companyName} a été acceptée.` },
  REJECTED: { type: NOTIFICATION_TYPES.APPLICATION_REJECTED, message: (a) => `Votre ${a.label} auprès de ${a.companyName} a été refusée.` },
};

async function notifyStudentOfEvent(application, eventStatus, companyName, detail = null, transaction = null) {
  const config = STUDENT_NOTIFICATION_BY_EVENT[eventStatus];
  if (!config) return;

  const studentProfile = await StudentProfile.findByPk(application.studentId, { transaction });
  if (!studentProfile) return;

  const label = application.type === "SPONTANEOUS_REQUEST" ? "demande de stage" : "candidature";
  await Notification.create({
    userId: studentProfile.userId,
    type: config.type,
    message: config.message({ companyName: companyName || "l'entreprise", label, detail }),
    relatedId: application.id,
  }, transaction ? { transaction } : undefined);
}

module.exports = { recordEvent, notifyStudentOfEvent };
