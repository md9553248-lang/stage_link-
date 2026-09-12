const { validationResult } = require("express-validator");

// Runs after a chain of express-validator checks. If any failed, replies
// with the standard { success: false, message, errors } shape instead of
// letting the controller execute against invalid data.
function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  return res.status(400).json({
    success: false,
    message: "Validation failed",
    errors: errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    })),
  });
}

module.exports = validateRequest;
