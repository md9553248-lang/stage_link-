const { body } = require("express-validator");
const { ROLES } = require("../constants");

const registerValidator = [
  body("accountType")
    .isIn([ROLES.STUDENT, ROLES.COMPANY])
    .withMessage("accountType must be STUDENT or COMPANY"),
  body("email").isEmail().withMessage("A valid email is required").normalizeEmail(),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long"),
  body("firstName")
    .if(body("accountType").equals(ROLES.STUDENT))
    .notEmpty()
    .withMessage("First name is required"),
  body("lastName")
    .if(body("accountType").equals(ROLES.STUDENT))
    .notEmpty()
    .withMessage("Last name is required"),
  body("name")
    .if(body("accountType").equals(ROLES.COMPANY))
    .notEmpty()
    .withMessage("Company name is required"),
];

const loginValidator = [
  body("email").isEmail().withMessage("A valid email is required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

const forgotValidator = [body("email").isEmail().withMessage("A valid email is required").normalizeEmail()];

const resetValidator = [
  body("token").isString().notEmpty(),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters long"),
];

module.exports = { registerValidator, loginValidator, forgotValidator, resetValidator };
