const { body, param, query } = require("express-validator");
const validator = require("validator");
const { INTERVIEW_QUESTION_TYPES } = require("../constants");

const questionListValidator = [
  query("domainId").optional({ values: "falsy" }).isUUID().withMessage("Domaine invalide"),
];

const sessionListValidator = [
  query("page").optional({ values: "falsy" }).isInt({ min: 1 }).toInt(),
  query("limit").optional({ values: "falsy" }).isInt({ min: 1, max: 50 }).toInt(),
];

const startSessionValidator = [
  body("domainId").custom((value) => {
    if (value === undefined || value === null || value === "") return true;
    return validator.isUUID(value);
  }).withMessage("Domaine invalide"),
];

const sessionIdValidator = [param("sessionId").isUUID().withMessage("Session invalide")];

const answerValidator = [
  ...sessionIdValidator,
  param("answerId").isUUID().withMessage("Réponse invalide"),
  body("answer").isString().trim().isLength({ min: 1, max: 5000 }).withMessage("La réponse doit contenir entre 1 et 5 000 caractères"),
];

const selfAssessmentValidator = [
  ...sessionIdValidator,
  body("assessments").isArray({ min: 5, max: 5 }).withMessage("L'auto-évaluation doit couvrir les cinq questions"),
  body("assessments").custom((assessments) =>
    Array.isArray(assessments)
    && assessments.length === 5
    && new Set(assessments.map((assessment) => assessment.answerId)).size === 5
  ).withMessage("Chaque question doit être évaluée une seule fois"),
  body("assessments.*.answerId").isUUID().withMessage("Réponse invalide"),
  body("assessments.*.clarityScore").isInt({ min: 1, max: 5 }).toInt(),
  body("assessments.*.relevanceScore").isInt({ min: 1, max: 5 }).toInt(),
  body("assessments.*.exampleScore").isInt({ min: 1, max: 5 }).toInt(),
  body("assessments.*.structureScore").isInt({ min: 1, max: 5 }).toInt(),
];

const completeSessionValidator = [
  ...sessionIdValidator,
];

const adminQuestionListValidator = [
  query("page").optional({ values: "falsy" }).isInt({ min: 1 }).toInt(),
  query("limit").optional({ values: "falsy" }).isInt({ min: 1, max: 50 }).toInt(),
  query("domainId").optional({ values: "falsy" }).isUUID().withMessage("Domaine invalide"),
  query("type").optional({ values: "falsy" }).isIn(Object.values(INTERVIEW_QUESTION_TYPES)),
  query("isActive").optional({ values: "falsy" }).isBoolean().toBoolean(),
  query("search").optional({ values: "falsy" }).isString().trim().isLength({ max: 120 }),
];

const adminQuestionValidator = [
  body("type").isIn(Object.values(INTERVIEW_QUESTION_TYPES)),
  body("domainId").custom((value, { req }) => {
    const domainId = value || null;
    if (domainId && !validator.isUUID(domainId)) throw new Error("Domaine invalide");
    if (req.body.type === INTERVIEW_QUESTION_TYPES.DOMAIN && !domainId) {
      throw new Error("Une question par domaine doit être associée à un domaine");
    }
    if (req.body.type === INTERVIEW_QUESTION_TYPES.FREQUENT && domainId) {
      throw new Error("Une question fréquente ne doit pas être associée à un domaine");
    }
    return true;
  }),
  body("question").isString().trim().isLength({ min: 5, max: 1000 }),
  body("advice").isString().trim().isLength({ min: 5, max: 3000 }),
  body("displayOrder").isInt({ min: 0 }).toInt(),
  body("isActive").isBoolean().toBoolean(),
];

const questionIdValidator = [param("id").isUUID().withMessage("Question invalide")];
const questionActiveValidator = [
  ...questionIdValidator,
  body("isActive").isBoolean().toBoolean(),
];

module.exports = {
  questionListValidator,
  sessionListValidator,
  startSessionValidator,
  sessionIdValidator,
  answerValidator,
  selfAssessmentValidator,
  completeSessionValidator,
  adminQuestionListValidator,
  adminQuestionValidator,
  questionIdValidator,
  questionActiveValidator,
};
