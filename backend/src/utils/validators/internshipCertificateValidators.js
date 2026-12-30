const { body } = require("express-validator");

const dateOnly = (field) =>
  body(field)
    .isISO8601({ strict: true })
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("La date doit être au format AAAA-MM-JJ");

const issueCertificateValidator = [
  dateOnly("startDate"),
  dateOnly("endDate"),
];

const revokeCertificateValidator = [
  body("reason").isString().trim().isLength({ min: 3, max: 1000 }),
];

module.exports = { issueCertificateValidator, revokeCertificateValidator };
