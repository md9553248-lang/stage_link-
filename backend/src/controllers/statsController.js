const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const { StudentProfile, CompanyProfile, CompanyMember, Internship, Application } = require("../models");
const { INTERNSHIP_STATUSES, APPLICATION_STATUSES } = require("../utils/constants");

const getPublicStats = asyncHandler(async (_req, res) => {
  const [students, companies, members, offers, accepted] = await Promise.all([
    StudentProfile.count(),
    CompanyProfile.findAll({ attributes: ["id", "userId"], raw: true }),
    CompanyMember.findAll({ where: { isActive: true }, attributes: ["userId", "companyId"], raw: true }),
    Internship.count({ where: { status: INTERNSHIP_STATUSES.PUBLISHED } }),
    Application.count({ where: { status: APPLICATION_STATUSES.ACCEPTED } }),
  ]);
  // Les comptes qui ont rejoint une équipe ne comptent pas comme des entreprises.
  const realCompanies = companies.filter((c) => !members.some((m) => m.userId === c.userId && m.companyId !== c.id));
  return sendSuccess(res, { message: "Statistiques", data: { students, companies: realCompanies.length, offers, accepted } });
});

module.exports = { getPublicStats };
