const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");
const ApiError = require("../utils/ApiError");

const UPLOADS_ROOT = path.join(__dirname, "..", "..", "uploads");

// Ensure upload directories exist
["cvs", "profiles", "logos", "private_docs"].forEach((dir) => {
  const fullPath = path.join(UPLOADS_ROOT, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
});

const LIMITS = {
  cv: { maxBytes: 5 * 1024 * 1024, mimeTypes: ["application/pdf"], extensions: [".pdf"] },
  photo: {
    maxBytes: 2 * 1024 * 1024,
    mimeTypes: ["image/jpeg", "image/png", "image/webp"],
    extensions: [".jpg", ".jpeg", ".png", ".webp"],
  },
  logo: {
    maxBytes: 2 * 1024 * 1024,
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml"],
    extensions: [".jpg", ".jpeg", ".png", ".webp", ".svg"],
  },
  verification_doc: {
    maxBytes: 10 * 1024 * 1024,
    mimeTypes: ["application/pdf", "image/jpeg", "image/png"],
    extensions: [".pdf", ".jpg", ".jpeg", ".png"],
  },
};

// Never trust a filename supplied by the client — generate a random one and
// keep only the (already-validated) extension. This also rules out path
// traversal, since the name never touches the original string at all.
function makeStorage(subfolder, kind) {
  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(UPLOADS_ROOT, subfolder)),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (!LIMITS[kind].extensions.includes(ext)) {
        return cb(ApiError.badRequest(`Extension de fichier non autorisée pour ce champ (${kind}).`));
      }
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  });
}

function fileFilter(kind) {
  return (req, file, cb) => {
    if (!LIMITS[kind].mimeTypes.includes(file.mimetype)) {
      return cb(ApiError.badRequest(`Type de fichier invalide. Formats acceptés : ${LIMITS[kind].mimeTypes.join(", ")}.`));
    }
    cb(null, true);
  };
}

const uploadCv = multer({
  storage: makeStorage("cvs", "cv"),
  fileFilter: fileFilter("cv"),
  limits: { fileSize: LIMITS.cv.maxBytes },
}).single("cv");

const uploadPhoto = multer({
  storage: makeStorage("profiles", "photo"),
  fileFilter: fileFilter("photo"),
  limits: { fileSize: LIMITS.photo.maxBytes },
}).single("photo");

const uploadLogo = multer({
  storage: makeStorage("logos", "logo"),
  fileFilter: fileFilter("logo"),
  limits: { fileSize: LIMITS.logo.maxBytes },
}).single("logo");

const uploadVerificationDoc = multer({
  storage: makeStorage("private_docs", "verification_doc"),
  fileFilter: fileFilter("verification_doc"),
  limits: { fileSize: LIMITS.verification_doc.maxBytes },
}).single("document");

module.exports = {
  uploadCv,
  uploadPhoto,
  uploadLogo,
  uploadVerificationDoc,
  LIMITS,
  UPLOADS_ROOT,
};
