const crypto = require("crypto");
const validator = require("validator");
const { sendMail } = require("../services/mailService");
const env = require("../config/env");
const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const { CompanyMember, CompanyInvitation, CompanyProfile, User, Notification, Internship, Application } = require("../models");
const { ROLES, COMPANY_ROLES, INVITATION_STATUSES, NOTIFICATION_TYPES } = require("../utils/constants");

async function resolveUserCompany(req) {
  if (req.company) return req.company;
  const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });
  if (!company) throw ApiError.badRequest("Profil entreprise introuvable pour ce compte");
  return company;
}

// GET /company/team — list members of the company
const listMembers = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);

  const members = await CompanyMember.findAll({
    where: { companyId: company.id, isActive: true },
    include: [
      {
        model: User,
        as: "user",
        attributes: ["id", "email", "role", "createdAt"],
      },
    ],
    order: [["createdAt", "ASC"]],
  });

  return sendSuccess(res, { message: "Membres de l'équipe", data: members });
});

// POST /company/team/invite — invite a collaborator by email
const inviteMember = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);
  const { email, role = COMPANY_ROLES.RECRUITER } = req.body;

  if (!email || !email.trim()) {
    throw ApiError.badRequest("L'adresse email est requise");
  }

  if (![COMPANY_ROLES.ADMIN, COMPANY_ROLES.RECRUITER, COMPANY_ROLES.MEMBER].includes(role)) {
    throw ApiError.badRequest("Rôle d'invitation invalide");
  }

  // Même normalisation qu'à l'inscription, sinon certaines adresses Gmail ne correspondent jamais.
  const normalizedEmail = validator.normalizeEmail(email.trim()) || email.trim().toLowerCase();

  // Check if email already belongs to an active member
  const existingUser = await User.findOne({ where: { email: normalizedEmail } });
  if (existingUser) {
    const existingMember = await CompanyMember.findOne({
      where: { companyId: company.id, userId: existingUser.id, isActive: true },
    });
    if (existingMember) {
      throw ApiError.conflict("Cet utilisateur est déjà membre de l'équipe");
    }
  }

  // Check for pending invitation
  const existingInvite = await CompanyInvitation.findOne({
    where: { companyId: company.id, email: normalizedEmail, status: INVITATION_STATUSES.PENDING },
  });
  if (existingInvite) {
    throw ApiError.conflict("Une invitation est déjà en cours pour cet email");
  }

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const invitation = await CompanyInvitation.create({
    companyId: company.id,
    email: normalizedEmail,
    role,
    token,
    status: INVITATION_STATUSES.PENDING,
    expiresAt,
    invitedByUserId: req.user.id,
  });

  // If user already exists in StageLink, send notification
  if (existingUser) {
    await Notification.create({
      userId: existingUser.id,
      type: NOTIFICATION_TYPES.COMPANY_INVITATION,
      message: `Vous avez été invité(e) à rejoindre l'équipe de ${company.name} avec le rôle de ${role}.`,
      relatedId: invitation.id,
    });
  }

  const emailSent = await sendMail({
    to: normalizedEmail,
    subject: `StageLink : rejoignez l'équipe de ${company.name}`,
    text: `Vous êtes invité(e) à rejoindre l'équipe de ${company.name}.\n\n1. Créez un compte entreprise avec l'adresse ${normalizedEmail} (${env.clientUrl}/inscription/entreprise), ou connectez-vous.\n2. Ouvrez ce lien (valable 7 jours) :\n${env.clientUrl}/invitation/${token}`,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: "Invitation créée",
    data: { ...invitation.toJSON(), emailSent },
  });
});

// GET /company/team/invitations — list pending invitations
const listInvitations = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);

  const invitations = await CompanyInvitation.findAll({
    where: { companyId: company.id },
    order: [["createdAt", "DESC"]],
  });

  return sendSuccess(res, { message: "Invitations", data: invitations });
});

// DELETE /company/team/invitations/:id — cancel/revoke an invitation
const cancelInvitation = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);

  const invitation = await CompanyInvitation.findOne({
    where: { id: req.params.id, companyId: company.id },
  });

  if (!invitation) throw ApiError.notFound("Invitation introuvable");

  await invitation.destroy();
  return sendSuccess(res, { message: "Invitation annulée" });
});

// POST /company/team/accept-invitation/:token — accept invitation by token
const acceptInvitation = asyncHandler(async (req, res) => {
  const { token } = req.params;

  const invitation = await CompanyInvitation.findOne({
    where: { token, status: INVITATION_STATUSES.PENDING },
  });

  if (!invitation) throw ApiError.notFound("Invitation invalide ou introuvable");

  if (new Date() > new Date(invitation.expiresAt)) {
    invitation.status = INVITATION_STATUSES.EXPIRED;
    await invitation.save();
    throw ApiError.badRequest("Cette invitation a expiré");
  }

  // Ensure current user email matches the invitation
  if (req.user.email.toLowerCase() !== invitation.email.toLowerCase()) {
    throw ApiError.forbidden("Cette invitation ne correspond pas à votre adresse email");
  }

  // Create or reactivate membership
  if (req.user.role !== ROLES.COMPANY) {
    throw ApiError.forbidden("Créez un compte entreprise avec cette adresse email pour accepter l'invitation");
  }
  const own = await CompanyProfile.findOne({ where: { userId: req.user.id } });
  if (own && own.id !== invitation.companyId) {
    const activity =
      (await Internship.count({ where: { companyId: own.id } })) +
      (await Application.count({ where: { companyId: own.id } }));
    if (activity > 0) {
      throw ApiError.conflict("Ce compte gère déjà sa propre entreprise. Utilisez une autre adresse email.");
    }
  }

  const [member, created] = await CompanyMember.findOrCreate({
    where: { companyId: invitation.companyId, userId: req.user.id },
    defaults: {
      companyId: invitation.companyId,
      userId: req.user.id,
      role: invitation.role,
      isActive: true,
    },
  });

  if (!created) {
    member.role = invitation.role;
    member.isActive = true;
    await member.save();
  }

  invitation.status = INVITATION_STATUSES.ACCEPTED;
  await invitation.save();

  return sendSuccess(res, {
    message: "Vous avez rejoint l'équipe avec succès",
    data: member,
  });
});

// PATCH /company/team/:id/role — change a member's role (OWNER only)
const updateMemberRole = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);
  const { role } = req.body;

  if (!Object.values(COMPANY_ROLES).includes(role)) {
    throw ApiError.badRequest("Rôle invalide");
  }

  const member = await CompanyMember.findOne({
    where: { id: req.params.id, companyId: company.id },
  });

  if (!member) throw ApiError.notFound("Membre introuvable");

  if (member.role === COMPANY_ROLES.OWNER && role !== COMPANY_ROLES.OWNER) {
    const ownerCount = await CompanyMember.count({
      where: { companyId: company.id, role: COMPANY_ROLES.OWNER, isActive: true },
    });
    if (ownerCount <= 1) {
      throw ApiError.badRequest("L'entreprise doit conserver au moins un propriétaire (OWNER)");
    }
  }

  member.role = role;
  await member.save();

  return sendSuccess(res, { message: "Rôle mis à jour", data: member });
});

// DELETE /company/team/:id — remove member from company (OWNER or ADMIN)
const removeMember = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);

  const member = await CompanyMember.findOne({
    where: { id: req.params.id, companyId: company.id },
  });

  if (!member) throw ApiError.notFound("Membre introuvable");

  if (member.role === COMPANY_ROLES.OWNER && req.companyRole !== COMPANY_ROLES.OWNER && req.user.role !== ROLES.ADMIN) {
    throw ApiError.forbidden("Seul un propriétaire peut retirer un propriétaire");
  }

  // Prevent removing the last owner
  if (member.role === COMPANY_ROLES.OWNER) {
    const ownerCount = await CompanyMember.count({
      where: { companyId: company.id, role: COMPANY_ROLES.OWNER, isActive: true },
    });
    if (ownerCount <= 1) {
      throw ApiError.badRequest("Impossible de supprimer le seul propriétaire de l'entreprise");
    }
  }

  member.isActive = false;
  await member.save();

  return sendSuccess(res, { message: "Membre retiré de l'équipe" });
});

module.exports = {
  listMembers,
  inviteMember,
  listInvitations,
  cancelInvitation,
  acceptInvitation,
  updateMemberRole,
  removeMember,
};
