const router = require("express").Router();
const applicationController = require("../controllers/applicationController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const { uuidParam } = require("../utils/validators/commonValidators");
const {
  createApplicationValidator,
  updateApplicationValidator,
  rejectApplicationValidator,
  proposeInterviewValidator,
  respondToInterviewValidator,
  listApplicationsValidator,
  applicationNoteValidator,
} = require("../utils/validators/applicationValidators");
const { ROLES } = require("../utils/constants");

router.use(authMiddleware); // every application route requires auth

router.post("/", createApplicationValidator, validateRequest, applicationController.createApplication);

// GET / and GET /my are the same listing, scoped to the caller's role —
// /my is offered as an explicit alias for clarity from the frontend.
router.get("/", listApplicationsValidator, validateRequest, applicationController.listApplications);
router.get("/my", listApplicationsValidator, validateRequest, applicationController.listApplications);

router.get("/:id/cv", uuidParam(), validateRequest, applicationController.downloadApplicationCv);
router.post("/:id/notes", uuidParam(), applicationNoteValidator, validateRequest, applicationController.addApplicationNote);
router.get("/:id", uuidParam(), validateRequest, applicationController.getApplication);
router.put("/:id", uuidParam(), updateApplicationValidator, validateRequest, applicationController.updateApplication);

router.patch("/:id/withdraw", uuidParam(), validateRequest, applicationController.withdrawApplication);
router.patch(
  "/:id/review",
  uuidParam(), validateRequest,
  roleMiddleware(ROLES.COMPANY, ROLES.ADMIN),
  applicationController.markReviewing
);
router.patch(
  "/:id/accept",
  uuidParam(), validateRequest,
  roleMiddleware(ROLES.COMPANY, ROLES.ADMIN),
  applicationController.acceptApplication
);
router.patch(
  "/:id/reject",
  uuidParam(), rejectApplicationValidator, validateRequest,
  roleMiddleware(ROLES.COMPANY, ROLES.ADMIN),
  applicationController.rejectApplication
);
router.patch(
  "/:id/view",
  uuidParam(), validateRequest,
  roleMiddleware(ROLES.COMPANY, ROLES.ADMIN),
  applicationController.markViewed
);
router.patch(
  "/:id/interview",
  uuidParam(), proposeInterviewValidator, validateRequest,
  roleMiddleware(ROLES.COMPANY, ROLES.ADMIN),
  applicationController.proposeInterview
);
router.patch(
  "/:id/interview/respond",
  uuidParam(), respondToInterviewValidator, validateRequest,
  roleMiddleware(ROLES.STUDENT),
  applicationController.respondToInterview
);

module.exports = router;
