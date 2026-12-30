const { body, query } = require("express-validator");
const {
  INTERNSHIP_TYPES,
  WORK_MODES,
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  INTERVIEW_MODES,
} = require("../constants");

const createApplicationValidator = [
  body("internshipId").isUUID().withMessage("internshipId must be a valid UUID"),
  body("coverLetter").optional().isString(),
  body("message").optional().isString(),
];

const createSpontaneousRequestValidator = [
  body("desiredPosition").optional().isString(),
  body("desiredDomain").optional().isString(),
  body("desiredType").optional({ nullable: true }).isIn(Object.values(INTERNSHIP_TYPES)),
  body("desiredWorkMode").optional({ nullable: true }).isIn(Object.values(WORK_MODES)),
  body("desiredDuration").optional().isString(),
  body("message").notEmpty().withMessage("Please describe your request").isString(),
  body("coverLetter").optional().isString(),
];

const updateApplicationValidator = [
  body("status").optional().isIn(Object.values(APPLICATION_STATUSES)),
  body("rejectionReason").optional({ nullable: true }).isString().isLength({ max: 255 }),
];

const listApplicationsValidator = [
  query("search").optional({ checkFalsy: true }).isString().isLength({ max: 100 }),
  query("internshipId").optional({ checkFalsy: true }).isUUID(),
  query("status").optional({ checkFalsy: true }).isIn(Object.values(APPLICATION_STATUSES)),
  query("type").optional({ checkFalsy: true }).isIn(Object.values(APPLICATION_TYPES)),
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 50 }),
];

const applicationNoteValidator = [
  body("content").isString().trim().isLength({ min: 1, max: 2000 }),
];

const rejectApplicationValidator = [
  body("reason").optional({ nullable: true }).isString().isLength({ max: 255 }),
];

const proposeInterviewValidator = [
  body("date")
    .optional({ nullable: true })
    .isISO8601({ strict: true })
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("La date doit être au format AAAA-MM-JJ"),
  body("time").optional({ nullable: true }).matches(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  body("mode").optional({ nullable: true }).isIn(Object.values(INTERVIEW_MODES)),
  body("location").optional({ nullable: true }).isString().isLength({ max: 255 }),
  body("message").optional({ nullable: true }).isString().isLength({ max: 2000 }),
];

const respondToInterviewValidator = [
  body("accepted").isBoolean().withMessage("accepted must be true or false"),
];

module.exports = {
  createApplicationValidator,
  createSpontaneousRequestValidator,
  listApplicationsValidator,
  applicationNoteValidator,
  updateApplicationValidator,
  rejectApplicationValidator,
  proposeInterviewValidator,
  respondToInterviewValidator,
};
