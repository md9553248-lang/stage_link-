const router = require("express").Router();
const studentController = require("../controllers/studentController");
const authMiddleware = require("../middlewares/authMiddleware");
const optionalAuth = require("../middlewares/optionalAuthMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const handleUpload = require("../middlewares/handleUpload");
const { uploadCv, uploadPhoto } = require("../config/upload");
const { uuidParam } = require("../utils/validators/commonValidators");

const idParam = uuidParam("id");
const subIdParam = uuidParam("subId");

// ── Core profile ─────────────────────────────────────────────
router.get("/:id/cv", authMiddleware, idParam, validateRequest, studentController.downloadCv);
router.get("/:id", optionalAuth, idParam, validateRequest, studentController.getStudent);
router.put("/:id", authMiddleware, idParam, validateRequest, studentController.updateStudent);
router.delete("/:id", authMiddleware, idParam, validateRequest, studentController.deleteStudent);

// ── Education ────────────────────────────────────────────────
router.post("/:id/educations", authMiddleware, idParam, validateRequest, studentController.educations.create);
router.put("/:id/educations/:subId", authMiddleware, idParam, subIdParam, validateRequest, studentController.educations.update);
router.delete("/:id/educations/:subId", authMiddleware, idParam, subIdParam, validateRequest, studentController.educations.remove);

// ── Experience ───────────────────────────────────────────────
router.post("/:id/experiences", authMiddleware, idParam, validateRequest, studentController.experiences.create);
router.put("/:id/experiences/:subId", authMiddleware, idParam, subIdParam, validateRequest, studentController.experiences.update);
router.delete("/:id/experiences/:subId", authMiddleware, idParam, subIdParam, validateRequest, studentController.experiences.remove);

// ── Projects ─────────────────────────────────────────────────
router.post("/:id/projects", authMiddleware, idParam, validateRequest, studentController.projects.create);
router.put("/:id/projects/:subId", authMiddleware, idParam, subIdParam, validateRequest, studentController.projects.update);
router.delete("/:id/projects/:subId", authMiddleware, idParam, subIdParam, validateRequest, studentController.projects.remove);

// ── Certifications ───────────────────────────────────────────
router.post("/:id/certifications", authMiddleware, idParam, validateRequest, studentController.certifications.create);
router.put("/:id/certifications/:subId", authMiddleware, idParam, subIdParam, validateRequest, studentController.certifications.update);
router.delete("/:id/certifications/:subId", authMiddleware, idParam, subIdParam, validateRequest, studentController.certifications.remove);

// ── Skills ───────────────────────────────────────────────────
router.post("/:id/skills", authMiddleware, idParam, validateRequest, studentController.addSkill);
router.delete("/:id/skills/:subId", authMiddleware, idParam, subIdParam, validateRequest, studentController.removeSkill);

// ── Languages ────────────────────────────────────────────────
router.post("/:id/languages", authMiddleware, idParam, validateRequest, studentController.addLanguage);
router.delete("/:id/languages/:subId", authMiddleware, idParam, subIdParam, validateRequest, studentController.removeLanguage);

// ── Internship preferences ──────────────────────────────────
router.put("/:id/preferences", authMiddleware, idParam, validateRequest, studentController.updatePreferences);

// ── CV & photo uploads ──────────────────────────────────────
router.post("/:id/cv", authMiddleware, idParam, validateRequest, handleUpload(uploadCv), studentController.uploadCv);
router.delete("/:id/cv", authMiddleware, idParam, validateRequest, studentController.deleteCv);
router.post("/:id/photo", authMiddleware, idParam, validateRequest, handleUpload(uploadPhoto), studentController.uploadPhoto);
router.delete("/:id/photo", authMiddleware, idParam, validateRequest, studentController.deletePhoto);

module.exports = router;
