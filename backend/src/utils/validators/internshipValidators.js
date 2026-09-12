const { body, query } = require("express-validator");
const { INTERNSHIP_TYPES, WORK_MODES } = require("../constants");

const createInternshipValidator = [
  body("title").notEmpty().withMessage("Title is required"),
  body("description").notEmpty().withMessage("Description is required"),
  body("region").notEmpty().withMessage("Region is required"),
  body("domain").notEmpty().withMessage("Domain is required"),
  body("duration").notEmpty().withMessage("Duration is required"),
  body("type")
    .isIn(Object.values(INTERNSHIP_TYPES))
    .withMessage(`type must be one of: ${Object.values(INTERNSHIP_TYPES).join(", ")}`),
  body("workMode")
    .optional()
    .isIn(Object.values(WORK_MODES))
    .withMessage(`workMode must be one of: ${Object.values(WORK_MODES).join(", ")}`),
  body("requiredLevel").optional({ nullable: true }).isString(),
  body("minExperienceMonths").optional({ nullable: true }).isInt({ min: 0 }).withMessage("minExperienceMonths must be a non-negative integer"),
];

const searchInternshipsValidator = [
  query("page").optional().isInt({ min: 1 }).withMessage("page must be a positive integer"),
  query("limit").optional().isInt({ min: 1, max: 50 }).withMessage("limit must be between 1 and 50"),
];

module.exports = { createInternshipValidator, searchInternshipsValidator };
