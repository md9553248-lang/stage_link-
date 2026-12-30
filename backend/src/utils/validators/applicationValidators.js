const { body, query } = require("express-validator");
const { INTERNSHIP_TYPES, WORK_MODES } = require("../constants");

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
  body("status").optional().isString(),
  body("rejectionReason").optional({ nullable: true }).isString(),
];

const listApplicationsValidator = [
  query("search").optional({ checkFalsy: true }).isString().isLength({ max: 100 }),
  query("internshipId").optional({ checkFalsy: true }).isUUID(),
];

const applicationNoteValidator = [
  body("content").isString().trim().isLength({ min: 1, max: 2000 }),
];

const rejectApplicationValidator = [
  body("reason").optional({ nullable: true }).isString(),
];

const proposeInterviewValidator = [
  body("date").optional({ nullable: true }).isString(),
  body("time").optional({ nullable: true }).isString(),
  body("mode").optional({ nullable: true }).isString(),
  body("location").optional({ nullable: true }).isString(),
  body("message").optional({ nullable: true }).isString(),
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
