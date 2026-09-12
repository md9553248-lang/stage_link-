const {
  CompanyProfile,
  CompanyVerificationDocument,
  CompanyVerificationRequest,
  Notification,
  sequelize,
} = require("../models");
const {
  NOTIFICATION_TYPES,
  VERIFICATION_DOC_STATUSES,
  VERIFICATION_STATUSES,
} = require("../utils/constants");

const COMPANY_ATTRIBUTES = ["id", "name", "slug", "email", "website", "verificationStatus", "verifiedAt"];

async function listVerificationRequests({ page = 1, limit = 20, status }) {
  const { rows, count } = await CompanyVerificationRequest.findAndCountAll({
    where: status ? { status } : {},
    include: [{ model: CompanyProfile, as: "company", attributes: COMPANY_ATTRIBUTES }],
    attributes: { exclude: ["taxId"] },
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });
  return { rows, pagination: { page, limit, total: count, pages: Math.ceil(count / limit) || 0 } };
}

async function getVerificationRequest(id) {
  return CompanyVerificationRequest.findByPk(id, {
    attributes: { exclude: ["taxId"] },
    include: [
      { model: CompanyProfile, as: "company", attributes: COMPANY_ATTRIBUTES },
      { model: CompanyVerificationDocument, as: "documents", attributes: { exclude: ["filePath"] } },
    ],
  });
}

async function reviewVerification({ id, status, rejectionReason, adminId }) {
  return sequelize.transaction(async (transaction) => {
    const request = await CompanyVerificationRequest.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!request) return null;

    const company = await CompanyProfile.findByPk(request.companyId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!company) return null;
    const isRejected = status === VERIFICATION_STATUSES.REJECTED;
    const now = new Date();
    request.status = status;
    request.reviewedAt = now;
    request.reviewedByUserId = adminId;
    request.rejectionReason = isRejected ? rejectionReason : null;
    await request.save({ transaction });

    company.verificationStatus = status;
    company.verifiedAt = status === VERIFICATION_STATUSES.VERIFIED ? now : null;
    company.rejectionReason = isRejected ? rejectionReason : null;
    await company.save({ transaction });

    await CompanyVerificationDocument.update(
      { status: isRejected ? VERIFICATION_DOC_STATUSES.REJECTED : VERIFICATION_DOC_STATUSES.APPROVED },
      { where: { verificationRequestId: request.id }, transaction }
    );

    await Notification.create({
      userId: company.userId,
      type: status === VERIFICATION_STATUSES.VERIFIED ? NOTIFICATION_TYPES.VERIFICATION_APPROVED : NOTIFICATION_TYPES.VERIFICATION_REJECTED,
      message: isRejected
        ? `Votre demande de vérification pour ${company.name} a été refusée : ${rejectionReason}.`
        : `Félicitations ! Votre entreprise ${company.name} est officiellement vérifiée sur StageLink.`,
      relatedId: request.id,
    }, { transaction });

    return request;
  });
}

module.exports = { listVerificationRequests, getVerificationRequest, reviewVerification };