const router = require("express").Router();
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const { ROLES } = require("../utils/constants");
const { adminReviewVerification } = require("../controllers/companyVerificationController");
const adminUserController = require("../controllers/adminUserController");
const adminDirectoryController = require("../controllers/adminDirectoryController");
const adminVerificationController = require("../controllers/adminVerificationController");
const adminInternshipController = require("../controllers/adminInternshipController");
const adminInterviewQuestionController = require("../controllers/adminInterviewQuestionController");
const {
  adminUserListValidator,
  adminUserIdValidator,
  adminUserStatusValidator,
  adminDirectoryListValidator,
  adminCompanyListValidator,
  adminVerificationListValidator,
  adminVerificationReviewValidator,
  adminInternshipListValidator,
  adminInternshipStatusValidator,
} = require("../utils/validators/adminValidators");
const {
  adminQuestionListValidator,
  adminQuestionValidator,
  questionActiveValidator,
  questionIdValidator,
} = require("../utils/validators/interviewPrepValidators");

router.use(authMiddleware, roleMiddleware(ROLES.ADMIN));

router.get("/users", adminUserListValidator, validateRequest, adminUserController.list);
router.get("/users/:id", adminUserIdValidator, validateRequest, adminUserController.getOne);
router.patch("/users/:id/status", adminUserStatusValidator, validateRequest, adminUserController.updateStatus);
router.get("/students", adminDirectoryListValidator, validateRequest, adminDirectoryController.listStudents);
router.get("/students/:id", adminUserIdValidator, validateRequest, adminDirectoryController.getStudent);
router.get("/companies", adminCompanyListValidator, validateRequest, adminDirectoryController.listCompanies);
router.get("/companies/:id", adminUserIdValidator, validateRequest, adminDirectoryController.getCompany);
router.get("/verifications", adminVerificationListValidator, validateRequest, adminVerificationController.list);
router.get("/verifications/:id", adminUserIdValidator, validateRequest, adminVerificationController.getOne);
router.get("/internships", adminInternshipListValidator, validateRequest, adminInternshipController.list);
router.get("/internships/:id", adminUserIdValidator, validateRequest, adminInternshipController.getOne);
router.patch("/internships/:id/status", adminInternshipStatusValidator, validateRequest, adminInternshipController.updateStatus);

// PATCH /admin/verifications/:id/review — admin approval or rejection
router.patch(
  "/verifications/:id/review",
  adminVerificationReviewValidator,
  validateRequest,
  adminReviewVerification
);
router.get(
  "/interview-questions",
  adminQuestionListValidator,
  validateRequest,
  adminInterviewQuestionController.list
);
router.post(
  "/interview-questions",
  adminQuestionValidator,
  validateRequest,
  adminInterviewQuestionController.create
);
router.put(
  "/interview-questions/:id",
  questionIdValidator,
  adminQuestionValidator,
  validateRequest,
  adminInterviewQuestionController.update
);
router.patch(
  "/interview-questions/:id/active",
  questionActiveValidator,
  validateRequest,
  adminInterviewQuestionController.setActive
);

module.exports = router;
