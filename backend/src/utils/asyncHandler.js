// Wrap every async controller with this so a rejected promise is forwarded
// to next(err) automatically instead of crashing the process unhandled.
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
