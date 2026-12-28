const ApiError = require("../utils/ApiError");
const { CompanyProfile } = require("../models");
const { getCompanyContext } = require("../utils/companyContext");
const { ROLES, COMPANY_ROLES } = require("../utils/constants");

/**
 * Middleware enforcing company team permissions (RBAC).
 *
 * @param {Array<string>} allowedRoles - e.g. ["OWNER", "ADMIN"]
 */
function companyPermissionMiddleware(allowedRoles = Object.values(COMPANY_ROLES)) {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        throw ApiError.unauthorized("Authentication required");
      }

      // Platform ADMIN bypasses company-level checks
      if (req.user.role === ROLES.ADMIN) {
        // If companyId is supplied in params, attach that company
        const targetCompanyId = req.params.companyId || req.params.id || req.body.companyId;
        if (targetCompanyId) {
          req.company = await CompanyProfile.findByPk(targetCompanyId);
        }
        return next();
      }

      if (req.user.role !== ROLES.COMPANY) {
        throw ApiError.forbidden("Access restricted to company accounts");
      }

      // 1. Check if user is the direct owner of a company profile
      const context = await getCompanyContext(req.user.id);
      if (!context) {
        throw ApiError.badRequest("You do not belong to any registered company");
      }
      const { company, role: memberRole } = context;
      req.companyMember = context.member;

      // req.params.id désigne un site, un document ou un membre, pas l'entreprise :
      // chaque contrôleur filtre ensuite par companyId.
      if (req.params.companyId && req.params.companyId !== company.id) {
        throw ApiError.forbidden("You do not have access to this company");
      }

      if (!allowedRoles.includes(memberRole)) {
        throw ApiError.forbidden(`Insufficient permissions. Required: ${allowedRoles.join(", ")}`);
      }

      req.company = company;
      req.companyRole = memberRole;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = companyPermissionMiddleware;
