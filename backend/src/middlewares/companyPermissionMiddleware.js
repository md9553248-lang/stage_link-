const ApiError = require("../utils/ApiError");
const { CompanyProfile, CompanyMember } = require("../models");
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
      let company = await CompanyProfile.findOne({ where: { userId: req.user.id } });
      let memberRole = COMPANY_ROLES.OWNER;

      // 2. If not direct owner, check if user is a member of an existing company
      if (!company) {
        const membership = await CompanyMember.findOne({
          where: { userId: req.user.id, isActive: true },
          include: [{ model: CompanyProfile, as: "company" }],
        });

        if (membership && membership.company) {
          company = membership.company;
          memberRole = membership.role;
          req.companyMember = membership;
        }
      } else {
        // Direct owner: ensure CompanyMember record exists for consistency
        let ownerMember = await CompanyMember.findOne({
          where: { companyId: company.id, userId: req.user.id },
        });
        if (!ownerMember) {
          ownerMember = await CompanyMember.create({
            companyId: company.id,
            userId: req.user.id,
            role: COMPANY_ROLES.OWNER,
            isActive: true,
          });
        }
        req.companyMember = ownerMember;
      }

      if (!company) {
        throw ApiError.badRequest("You do not belong to any registered company");
      }

      // If a specific companyId is targeted in the route, verify ownership
      const paramCompanyId = req.params.companyId || req.params.id;
      if (paramCompanyId && paramCompanyId !== company.id) {
        throw ApiError.forbidden("You do not have access to this company");
      }

      // 3. Verify role requirement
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
