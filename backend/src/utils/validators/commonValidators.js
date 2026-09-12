const { param } = require("express-validator");

const uuidParam = (name = "id") =>
  param(name).isUUID().withMessage(`${name} must be a valid UUID`);

module.exports = { uuidParam };
