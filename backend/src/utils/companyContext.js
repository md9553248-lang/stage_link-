const { CompanyProfile, CompanyMember } = require("../models");
const { COMPANY_ROLES } = require("./constants");

const WRITE_ROLES = [COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN, COMPANY_ROLES.RECRUITER];

// L'entreprise au nom de laquelle agit un compte : d'abord l'équipe qu'il a
// rejointe par invitation, sinon sa propre entreprise.
async function getCompanyContext(userId) {
  const own = await CompanyProfile.findOne({ where: { userId } });
  const memberships = await CompanyMember.findAll({
    where: { userId, isActive: true },
    include: [{ model: CompanyProfile, as: "company" }],
    order: [["createdAt", "DESC"]],
  });

  const joined = memberships.find((m) => m.company && (!own || m.companyId !== own.id));
  if (joined) return { company: joined.company, role: joined.role, member: joined };
  if (!own) return null;

  let member = memberships.find((m) => m.companyId === own.id);
  if (!member) {
    member = await CompanyMember.findOne({ where: { companyId: own.id, userId } });
  }
  if (!member) {
    member = await CompanyMember.create({ companyId: own.id, userId, role: COMPANY_ROLES.OWNER, isActive: true });
  }
  return { company: own, role: COMPANY_ROLES.OWNER, member };
}

const canRecruit = (context) => !!context && WRITE_ROLES.includes(context.role);

module.exports = { getCompanyContext, canRecruit };
