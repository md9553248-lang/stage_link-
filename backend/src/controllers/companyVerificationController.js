const fs = require("fs");
const path = require("path");
const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const {
  CompanyProfile,
  CompanyVerificationRequest,
  CompanyVerificationDocument,
  Notification,
} = require("../models");
const {
  VERIFICATION_STATUSES,
  VERIFICATION_DOC_STATUSES,
  NOTIFICATION_TYPES,
  ROLES,
} = require("../utils/constants");
const { getCompanyContext } = require("../utils/companyContext");
const { UPLOADS_ROOT } = require("../config/upload");
const { reviewVerification } = require("../services/adminVerificationService");
const { deleteUploadedFile } = require("../utils/uploadFiles");

async function resolveUserCompany(req) {
  if (req.company) return req.company;
  const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });
  if (!company) throw ApiError.badRequest("Profil entreprise introuvable pour ce compte");
  return company;
}

// GET /company/verification — current verification state and documents
const getVerificationStatus = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);

  const latestRequest = await CompanyVerificationRequest.findOne({
    where: { companyId: company.id },
    order: [["createdAt", "DESC"]],
    include: [{ model: CompanyVerificationDocument, as: "documents" }],
  });

  const allDocuments = await CompanyVerificationDocument.findAll({
    where: { companyId: company.id },
    order: [["createdAt", "DESC"]],
  });

  return sendSuccess(res, {
    message: "Statut de vérification",
    data: {
      verificationStatus: company.verificationStatus,
      verifiedAt: company.verifiedAt,
      rejectionReason: company.rejectionReason,
      latestRequest,
      documents: allDocuments,
    },
  });
});

// POST /company/verification/documents — upload a verification document
const uploadDocument = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);
  if (!req.file) throw ApiError.badRequest("Aucun fichier fourni");

  const { type = "REGISTRATION_DOCUMENT" } = req.body;

  let doc;
  try {
    doc = await CompanyVerificationDocument.create({
      companyId: company.id,
      type,
      filePath: req.file.filename,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      status: VERIFICATION_DOC_STATUSES.PENDING,
    });
  } catch (error) {
    await deleteUploadedFile(req.file.filename, "private_docs");
    throw error;
  }

  return sendSuccess(res, {
    statusCode: 201,
    message: "Document déposé avec succès",
    data: doc,
  });
});

// DELETE /company/verification/documents/:id — delete an uploaded document
const deleteDocument = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);
  const doc = await CompanyVerificationDocument.findOne({
    where: { id: req.params.id, companyId: company.id },
  });

  if (!doc) throw ApiError.notFound("Document introuvable");

  await doc.destroy();
  await deleteUploadedFile(doc.filePath, "private_docs");
  return sendSuccess(res, { message: "Document supprimé" });
});

// GET /company/verification/documents/:id/download — protected download
const downloadDocument = asyncHandler(async (req, res) => {
  const doc = await CompanyVerificationDocument.findByPk(req.params.id);
  if (!doc) throw ApiError.notFound("Document introuvable");

  // Check access: must be ADMIN or member of this company
  if (req.user.role !== ROLES.ADMIN) {
    const userCompany = (await getCompanyContext(req.user.id))?.company;
    if (!userCompany || userCompany.id !== doc.companyId) {
      throw ApiError.forbidden("Vous n'êtes pas autorisé(e) à télécharger ce document");
    }
  }

  const absolutePath = path.join(UPLOADS_ROOT, "private_docs", path.basename(doc.filePath));
  if (!fs.existsSync(absolutePath)) {
    throw ApiError.notFound("Fichier physique introuvable sur le serveur");
  }

  res.setHeader("Content-Type", doc.mimeType);
  res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(doc.fileName)}"`);
  return res.sendFile(absolutePath);
});

// POST /company/verification/submit — submit a verification request
const submitVerification = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);

  // Prevent multiple pending submissions
  if (company.verificationStatus === VERIFICATION_STATUSES.PENDING) {
    throw ApiError.badRequest("Une demande de vérification est déjà en cours d'examen");
  }

  if (company.verificationStatus === VERIFICATION_STATUSES.VERIFIED) {
    throw ApiError.badRequest("Votre entreprise est déjà vérifiée");
  }

  const { legalName, registrationNumber, taxId, contactEmail, contactPhone, address } = req.body;

  if (!legalName || !contactEmail || !contactPhone) {
    throw ApiError.badRequest("Le nom légal, l'email et le téléphone de contact sont obligatoires");
  }

  // Check that at least one document has been uploaded
  const documentsCount = await CompanyVerificationDocument.count({
    where: { companyId: company.id },
  });

  if (documentsCount === 0) {
    throw ApiError.badRequest("Veuillez fournir au moins un document justificatif officiel (registre de commerce, NINEA, etc.)");
  }

  const verificationRequest = await CompanyVerificationRequest.create({
    companyId: company.id,
    legalName: legalName.trim(),
    registrationNumber: registrationNumber ? registrationNumber.trim() : null,
    taxId: taxId ? taxId.trim() : null,
    contactEmail: contactEmail.trim(),
    contactPhone: contactPhone.trim(),
    address: address ? address.trim() : null,
    status: VERIFICATION_STATUSES.PENDING,
  });

  // Attach all pending documents to this request
  await CompanyVerificationDocument.update(
    { verificationRequestId: verificationRequest.id },
    { where: { companyId: company.id, verificationRequestId: null } }
  );

  company.verificationStatus = VERIFICATION_STATUSES.PENDING;
  company.rejectionReason = null;
  await company.save();

  // Notify the company user
  await Notification.create({
    userId: company.userId,
    type: NOTIFICATION_TYPES.VERIFICATION_SUBMITTED,
    message: "Votre demande de vérification a bien été soumise et est en cours d'examen.",
    relatedId: verificationRequest.id,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: "Demande de vérification soumise avec succès",
    data: verificationRequest,
  });
});

// PATCH /admin/verifications/:id/review — admin moderation
const adminReviewVerification = asyncHandler(async (req, res) => {
  if (req.user.role !== ROLES.ADMIN) {
    throw ApiError.forbidden("Action réservée aux administrateurs");
  }

  const { status, rejectionReason } = req.body;
  if (![VERIFICATION_STATUSES.VERIFIED, VERIFICATION_STATUSES.REJECTED].includes(status)) {
    throw ApiError.badRequest("Statut invalide. Valeurs acceptées : VERIFIED, REJECTED");
  }

  if (status === VERIFICATION_STATUSES.REJECTED && !rejectionReason?.trim()) {
    throw ApiError.badRequest("Un motif est obligatoire pour refuser une vérification");
  }

  const request = await reviewVerification({
    id: req.params.id,
    status,
    rejectionReason: rejectionReason?.trim() || null,
    adminId: req.user.id,
  });
  if (!request) throw ApiError.notFound("Demande de vérification introuvable");

  return sendSuccess(res, { message: `Demande ${status}`, data: request });
});

module.exports = {
  getVerificationStatus,
  uploadDocument,
  deleteDocument,
  downloadDocument,
  submitVerification,
  adminReviewVerification,
};
