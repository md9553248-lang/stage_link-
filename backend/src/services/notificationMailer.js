// Envoie un e-mail pour les notifications importantes d'une candidature.
// « Consultée » est volontairement exclue, pour ne pas inonder les étudiants.
const { Op } = require("sequelize");
const { Notification, User, CompanyProfile, CompanyMember } = require("../models");
const { NOTIFICATION_TYPES: T, COMPANY_ROLES } = require("../utils/constants");
const { sendMail } = require("./mailService");
const env = require("../config/env");

const SUBJECTS = {
  [T.NEW_APPLICATION]: "nouvelle candidature",
  [T.NEW_SPONTANEOUS_REQUEST]: "nouvelle demande de stage",
  [T.INTERVIEW_RESPONSE]: "réponse à votre proposition d'entretien",
  [T.INTERVIEW_INVITATION]: "on vous propose un entretien",
  [T.APPLICATION_ACCEPTED]: "votre candidature est acceptée",
  [T.APPLICATION_REJECTED]: "réponse à votre candidature",
<<<<<<< HEAD
  [T.NEW_MESSAGE]: "vous avez un nouveau message",
=======
>>>>>>> origin/main
};

const FOR_COMPANY = [T.NEW_APPLICATION, T.NEW_SPONTANEOUS_REQUEST, T.INTERVIEW_RESPONSE];

// Côté entreprise : le propriétaire, plus les administrateurs et recruteurs de l'équipe.
async function recipientIds(notification) {
  const ids = new Set([notification.userId]);
<<<<<<< HEAD
  if (FOR_COMPANY.includes(notification.type) || notification.type === T.NEW_MESSAGE) {
=======
  if (FOR_COMPANY.includes(notification.type)) {
>>>>>>> origin/main
    const company = await CompanyProfile.findOne({ where: { userId: notification.userId } });
    if (company) {
      const team = await CompanyMember.findAll({
        where: { companyId: company.id, isActive: true, role: { [Op.in]: [COMPANY_ROLES.ADMIN, COMPANY_ROLES.RECRUITER] } },
      });
      team.forEach((member) => ids.add(member.userId));
    }
  }
  return [...ids];
}

async function emailNotification(notification) {
  const users = await User.findAll({ where: { id: await recipientIds(notification), isActive: true } });
<<<<<<< HEAD
  const page = notification.type === T.NEW_MESSAGE ? "messages" : "applications";
  const link = `${env.clientUrl}/${page}/${notification.relatedId}`;
=======
  const link = `${env.clientUrl}/applications/${notification.relatedId}`;
>>>>>>> origin/main
  await Promise.all(
    users.map((user) =>
      sendMail({
        to: user.email,
        subject: `StageLink : ${SUBJECTS[notification.type]}`,
        text: `${notification.message}\n\nVoir le détail :\n${link}`,
      })
    )
  );
}

// Sans « await » : la réponse à l'utilisateur n'attend pas le serveur d'e-mails.
Notification.addHook("afterCreate", "email", (notification) => {
  if (!SUBJECTS[notification.type]) return;
  emailNotification(notification).catch((err) => console.error("E-mail de suivi :", err.message));
});
