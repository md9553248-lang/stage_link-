const router = require("express").Router();
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const { ROLES } = require("../utils/constants");
const {
  questionListValidator,
  sessionListValidator,
  startSessionValidator,
  sessionIdValidator,
  answerValidator,
  selfAssessmentValidator,
  completeSessionValidator,
} = require("../utils/validators/interviewPrepValidators");
const controller = require("../controllers/interviewPrepController");

router.use(authMiddleware, roleMiddleware(ROLES.STUDENT));

router.get("/questions", questionListValidator, validateRequest, controller.listQuestions);
router.post("/sessions", startSessionValidator, validateRequest, controller.startSession);
router.get("/sessions", sessionListValidator, validateRequest, controller.listSessions);
router.get("/sessions/:sessionId", sessionIdValidator, validateRequest, controller.getSession);
router.put("/sessions/:sessionId/answers/:answerId", answerValidator, validateRequest, controller.saveAnswer);
router.put("/sessions/:sessionId/self-assessment", selfAssessmentValidator, validateRequest, controller.saveSelfAssessment);
router.patch("/sessions/:sessionId/complete", completeSessionValidator, validateRequest, controller.completeSession);

module.exports = router;
