const router = require("express").Router();
const authMiddleware = require("../middlewares/authMiddleware");
const companyPermissionMiddleware = require("../middlewares/companyPermissionMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const { uploadLogo, uploadVerificationDoc } = require("../config/upload");
const { COMPANY_ROLES } = require("../utils/constants");
const companyController = require("../controllers/companyController");
const companyLocationController = require("../controllers/companyLocationController");
const companyTeamController = require("../controllers/companyTeamController");
const companyVerificationController = require("../controllers/companyVerificationController");

// ── Profile & Brand ────────────────────────────────────────────────────────
router.get(
  "/profile",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN, COMPANY_ROLES.RECRUITER, COMPANY_ROLES.MEMBER]),
  companyController.getMyCompanyProfile
);

router.patch(
  "/profile",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN]),
  companyController.updateCompany
);

router.post(
  "/logo",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN]),
  uploadLogo,
  companyController.uploadLogo
);

router.delete(
  "/logo",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN]),
  companyController.deleteLogo
);

router.put(
  "/domains",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN]),
  companyController.setCompanyDomains
);

// ── Locations ─────────────────────────────────────────────────────────────
router.get(
  "/locations",
  authMiddleware,
  companyPermissionMiddleware(),
  companyLocationController.listLocations
);

router.post(
  "/locations",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN]),
  companyLocationController.addLocation
);

router.put(
  "/locations/:id",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN]),
  companyLocationController.updateLocation
);

router.delete(
  "/locations/:id",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN]),
  companyLocationController.deleteLocation
);

// ── Team & Collaborators ──────────────────────────────────────────────────
router.get(
  "/team",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN, COMPANY_ROLES.RECRUITER]),
  companyTeamController.listMembers
);

router.post(
  "/team/invite",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN]),
  companyTeamController.inviteMember
);

router.get(
  "/team/invitations",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN]),
  companyTeamController.listInvitations
);

router.delete(
  "/team/invitations/:id",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN]),
  companyTeamController.cancelInvitation
);

router.post(
  "/team/accept-invitation/:token",
  authMiddleware,
  companyTeamController.acceptInvitation
);

router.patch(
  "/team/:id/role",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER]),
  companyTeamController.updateMemberRole
);

router.delete(
  "/team/:id",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN]),
  companyTeamController.removeMember
);

// ── Verification System ───────────────────────────────────────────────────
router.get(
  "/verification",
  authMiddleware,
  companyPermissionMiddleware(),
  companyVerificationController.getVerificationStatus
);

router.post(
  "/verification/documents",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN]),
  uploadVerificationDoc,
  companyVerificationController.uploadDocument
);

router.delete(
  "/verification/documents/:id",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN]),
  companyVerificationController.deleteDocument
);

router.get(
  "/verification/documents/:id/download",
  authMiddleware,
  companyVerificationController.downloadDocument
);

router.post(
  "/verification/submit",
  authMiddleware,
  companyPermissionMiddleware([COMPANY_ROLES.OWNER, COMPANY_ROLES.ADMIN]),
  companyVerificationController.submitVerification
);

module.exports = router;
