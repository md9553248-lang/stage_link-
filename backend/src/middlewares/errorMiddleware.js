const env = require("../config/env");
const ApiError = require("../utils/ApiError");

// Normalizes any thrown/forwarded error — ApiError, Sequelize errors,
// JWT errors, or an unexpected bug — into the same JSON envelope, and
// never leaks internals (stack traces, SQL, file paths) outside of dev.
function errorMiddleware(err, req, res, _next) {
  let error = err;

  // Sequelize validation / unique constraint errors → 400 / 409
  if (err.name === "SequelizeValidationError" || err.name === "SequelizeUniqueConstraintError") {
    const messages = err.errors?.map((e) => ({ field: e.path, message: e.message })) || [];
    error = new ApiError(
      err.name === "SequelizeUniqueConstraintError" ? 409 : 400,
      "Validation failed",
      messages
    );
  }

  // Sequelize foreign key / db errors
  if (err.name === "SequelizeForeignKeyConstraintError") {
    error = ApiError.badRequest("Invalid reference to a related resource");
  }

  if (!(error instanceof ApiError)) {
    error = ApiError.internal(env.isProduction ? "Internal server error" : err.message);
  }

  if (!env.isProduction && !error.isOperational) {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  const response = {
    success: false,
    message: error.message,
  };

  if (error.errors && error.errors.length > 0) {
    response.errors = error.errors;
  }

  if (!env.isProduction && err.stack) {
    response.stack = err.stack;
  }

  res.status(error.statusCode || 500).json(response);
}

module.exports = errorMiddleware;
