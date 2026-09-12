// Every successful response goes through here so the envelope shape
// ({ success, message, data, pagination? }) never drifts between routes.
function sendSuccess(res, { statusCode = 200, message = "Success", data = null, pagination = null }) {
  const body = { success: true, message };
  if (data !== null) body.data = data;
  if (pagination !== null) body.pagination = pagination;
  return res.status(statusCode).json(body);
}

module.exports = sendSuccess;
