const multer = require("multer");
const ApiError = require("../utils/ApiError");

// Multer calls its callback with (err) instead of throwing, so a plain
// route-level `app.use(uploadCv)` would silently swallow errors. This
// wraps it into a normal Express middleware that forwards to next(err).
function handleUpload(multerMiddleware) {
  return (req, res, next) => {
    multerMiddleware(req, res, (err) => {
      if (!err) return next();

      if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
        return next(ApiError.badRequest("Le fichier dépasse la taille maximale autorisée."));
      }
      if (err instanceof ApiError) return next(err);
      return next(ApiError.badRequest(err.message || "Échec de l'envoi du fichier."));
    });
  };
}

module.exports = handleUpload;
