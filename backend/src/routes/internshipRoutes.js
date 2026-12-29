const router = require("express").Router();
const internshipController = require("../controllers/internshipController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const optionalAuth = require("../middlewares/optionalAuthMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const { uuidParam } = require("../utils/validators/commonValidators");
const { createInternshipValidator, searchInternshipsValidator } = require("../utils/validators/internshipValidators");
const { ROLES } = require("../utils/constants");

// GET /internships?search=&region=&domain=&type=&duration=&workMode=&page=&limit=&sort=
router.get("/", searchInternshipsValidator, validateRequest, internshipController.listInternships);
router.get("/mine", authMiddleware, roleMiddleware(ROLES.COMPANY), internshipController.listMyInternships);
router.get(
  "/:id/candidates/matching",
  authMiddleware,
  roleMiddleware(ROLES.COMPANY, ROLES.ADMIN),
  uuidParam(),
  validateRequest,
  internshipController.getMatchingCandidates
);
router.get(
  "/:id/match",
  authMiddleware,
  roleMiddleware(ROLES.STUDENT),
  uuidParam(),
  validateRequest,
  internshipController.getMatch
);
router.get("/:id", optionalAuth, uuidParam(), validateRequest, internshipController.getInternship);

router.post(
  "/",
  authMiddleware,
  roleMiddleware(ROLES.COMPANY, ROLES.ADMIN),
  createInternshipValidator,
  validateRequest,
  internshipController.createInternship
);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware(ROLES.COMPANY, ROLES.ADMIN),
  uuidParam(),
  validateRequest,
  internshipController.updateInternship
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware(ROLES.COMPANY, ROLES.ADMIN),
  uuidParam(),
  validateRequest,
  internshipController.deleteInternship
);

module.exports = router;
