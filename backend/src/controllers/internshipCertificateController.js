const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const {
  Application,
  CompanyProfile,
  Internship,
  InternshipCertificate,
  StudentProfile,
  sequelize,
} = require("../models");
const { APPLICATION_STATUSES, ROLES, VERIFICATION_STATUSES } = require("../utils/constants");
const { canRecruit, getCompanyContext } = require("../utils/companyContext");
const { getVerificationUrl, renderCertificatePdf } = require("../services/internshipCertificateService");

function serializeCertificate(certificate, { includeRevocationReason = false } = {}) {
  const result = {
    id: certificate.id,
    publicId: certificate.publicId,
    studentName: certificate.studentName,
    companyName: certificate.companyName,
    positionTitle: certificate.positionTitle,
    startDate: certificate.startDate,
    endDate: certificate.endDate,
    issuedAt: certificate.issuedAt,
    revokedAt: certificate.revokedAt,
    verificationUrl: getVerificationUrl(certificate.publicId),
  };
  if (includeRevocationReason) result.revocationReason = certificate.revocationReason;
  return result;
}

async function requireRecruitingCompany(userId) {
  const context = await getCompanyContext(userId);
  if (!context) throw ApiError.forbidden("Aucune entreprise associée à ce compte");
  if (!canRecruit(context)) {
    throw ApiError.forbidden("Votre rôle ne permet pas de gérer les attestations");
  }
  return context;
}

async function assertCertificateReadAccess(req, certificate) {
  if (req.user.role === ROLES.STUDENT) {
    const profile = await StudentProfile.findOne({ where: { userId: req.user.id } });
    if (!profile || profile.id !== certificate.studentId) {
      throw ApiError.forbidden("Vous ne pouvez consulter que vos propres attestations");
    }
    return { isCompany: false };
  }

  if (req.user.role === ROLES.COMPANY) {
    const context = await getCompanyContext(req.user.id);
    if (!context || context.company.id !== certificate.companyId) {
      throw ApiError.forbidden("Cette attestation n'appartient pas à votre entreprise");
    }
    return { isCompany: true };
  }

  throw ApiError.forbidden("Accès réservé à l'étudiant concerné et à son entreprise");
}

async function findApplicationForReader(req, applicationId) {
  const application = await Application.findByPk(applicationId);
  if (!application) throw ApiError.notFound("Candidature introuvable");

  if (req.user.role === ROLES.STUDENT) {
    const profile = await StudentProfile.findOne({ where: { userId: req.user.id } });
    if (!profile || profile.id !== application.studentId) {
      throw ApiError.forbidden("Vous ne pouvez consulter que vos propres attestations");
    }
    return { application, isCompany: false };
  }

  if (req.user.role === ROLES.COMPANY) {
    const context = await getCompanyContext(req.user.id);
    if (!context || context.company.id !== application.companyId) {
      throw ApiError.forbidden("Cette candidature n'appartient pas à votre entreprise");
    }
    return { application, isCompany: true };
  }

  throw ApiError.forbidden("Accès réservé à l'étudiant concerné et à son entreprise");
}

const listForApplication = asyncHandler(async (req, res) => {
  const { application, isCompany } = await findApplicationForReader(req, req.params.applicationId);
  const certificates = await InternshipCertificate.findAll({
    where: { applicationId: application.id },
    order: [["issuedAt", "DESC"]],
  });

  return sendSuccess(res, {
    message: "Attestations de la candidature",
    data: certificates.map((certificate) => serializeCertificate(certificate, { includeRevocationReason: isCompany })),
  });
});

const issue = asyncHandler(async (req, res) => {
  const context = await requireRecruitingCompany(req.user.id);
  const { company } = context;
  if (company.verificationStatus !== VERIFICATION_STATUSES.VERIFIED) {
    throw ApiError.forbidden("Seule une entreprise vérifiée peut délivrer une attestation");
  }

  const { startDate, endDate } = req.body;
  if (startDate > endDate) throw ApiError.badRequest("La date de fin doit être postérieure ou égale à la date de début");

  const certificate = await sequelize.transaction(async (transaction) => {
    const currentCompany = await CompanyProfile.findByPk(company.id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!currentCompany || currentCompany.verificationStatus !== VERIFICATION_STATUSES.VERIFIED) {
      throw ApiError.forbidden("Seule une entreprise vérifiée peut délivrer une attestation");
    }

    const application = await Application.findOne({
      where: { id: req.params.applicationId, companyId: company.id },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!application) throw ApiError.notFound("Candidature introuvable pour cette entreprise");
    if (application.status !== APPLICATION_STATUSES.ACCEPTED) {
      throw ApiError.badRequest("Une attestation ne peut être délivrée que pour une candidature acceptée");
    }

    const existing = await InternshipCertificate.findOne({
      where: { applicationId: application.id, revokedAt: null },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (existing) throw ApiError.conflict("Une attestation active existe déjà pour cette candidature");

    const student = await StudentProfile.findByPk(application.studentId, { transaction });
    if (!student) throw ApiError.badRequest("Le profil étudiant associé est introuvable");
    const internship = application.internshipId
      ? await Internship.findByPk(application.internshipId, { transaction })
      : null;
    const positionTitle = internship?.title || application.desiredPosition;
    const studentName = [student.firstName, student.lastName].map((part) => part.trim()).filter(Boolean).join(" ");
    if (!studentName) throw ApiError.badRequest("Le nom de l'étudiant doit être renseigné");
    if (!currentCompany.name?.trim()) throw ApiError.badRequest("Le nom de l'entreprise doit être renseigné");
    if (!positionTitle?.trim()) {
      throw ApiError.badRequest("Le poste doit être renseigné avant de délivrer une attestation");
    }

    return InternshipCertificate.create({
      applicationId: application.id,
      studentId: student.id,
      companyId: company.id,
      issuerUserId: req.user.id,
      studentName,
      companyName: currentCompany.name.trim(),
      positionTitle: positionTitle.trim(),
      startDate,
      endDate,
    }, { transaction });
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: "Attestation délivrée",
    data: serializeCertificate(certificate, { includeRevocationReason: true }),
  });
});

const revoke = asyncHandler(async (req, res) => {
  const context = await requireRecruitingCompany(req.user.id);
  const certificate = await sequelize.transaction(async (transaction) => {
    const record = await InternshipCertificate.findOne({
      where: { id: req.params.id, companyId: context.company.id },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!record) throw ApiError.notFound("Attestation introuvable pour cette entreprise");
    if (record.revokedAt) throw ApiError.badRequest("Cette attestation a déjà été révoquée");

    record.revokedAt = new Date();
    record.revocationReason = req.body.reason.trim();
    record.revokedByUserId = req.user.id;
    await record.save({ transaction });
    return record;
  });

  return sendSuccess(res, {
    message: "Attestation révoquée",
    data: serializeCertificate(certificate, { includeRevocationReason: true }),
  });
});

const downloadPdf = asyncHandler(async (req, res) => {
  const certificate = await InternshipCertificate.findByPk(req.params.id);
  if (!certificate) throw ApiError.notFound("Attestation introuvable");
  await assertCertificateReadAccess(req, certificate);

  const pdf = await renderCertificatePdf(certificate);
  res.set({
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="attestation-stage-${certificate.publicId}.pdf"`,
    "Cache-Control": "private, no-store",
  });
  return res.send(pdf);
});

const verifyPublicId = asyncHandler(async (req, res) => {
  const certificate = await InternshipCertificate.findOne({ where: { publicId: req.params.publicId } });
  if (!certificate) throw ApiError.notFound("Attestation introuvable");

  return sendSuccess(res, {
    message: "Vérification de l'attestation",
    data: {
      publicId: certificate.publicId,
      status: certificate.revokedAt ? "REVOKED" : "VALID",
      studentName: certificate.studentName,
      companyName: certificate.companyName,
      positionTitle: certificate.positionTitle,
      startDate: certificate.startDate,
      endDate: certificate.endDate,
    },
  });
});

module.exports = { listForApplication, issue, revoke, downloadPdf, verifyPublicId };
