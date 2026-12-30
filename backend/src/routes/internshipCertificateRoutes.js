const router = require("express").Router();
const certificateController = require("../controllers/internshipCertificateController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const { uuidParam } = require("../utils/validators/commonValidators");
const { issueCertificateValidator, revokeCertificateValidator } = require("../utils/validators/internshipCertificateValidators");
const { ROLES } = require("../utils/constants");

router.get(
  "/verify/:publicId",
  uuidParam("publicId"),
  validateRequest,
  certificateController.verifyPublicId
);

router.use(authMiddleware);

router.get(
  "/applications/:applicationId",
  roleMiddleware(ROLES.COMPANY, ROLES.STUDENT),
  uuidParam("applicationId"),
  validateRequest,
  certificateController.listForApplication
);
router.post(
  "/applications/:applicationId",
  roleMiddleware(ROLES.COMPANY),
  uuidParam("applicationId"),
  issueCertificateValidator,
  validateRequest,
  certificateController.issue
);
router.patch(
  "/:id/revoke",
  roleMiddleware(ROLES.COMPANY),
  uuidParam(),
  revokeCertificateValidator,
  validateRequest,
  certificateController.revoke
);
router.get(
  "/:id/pdf",
  roleMiddleware(ROLES.COMPANY, ROLES.STUDENT),
  uuidParam(),
  validateRequest,
  certificateController.downloadPdf
);

module.exports = router;
