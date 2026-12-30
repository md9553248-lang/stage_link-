const { sequelize, User, Application } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const {
  StudentProfile, Education, Experience, Project, Certification,
  StudentSkill, StudentLanguage, InternshipPreference,
} = require("../models");
const { ROLES } = require("../utils/constants");
const { canAccessCv, sendCv } = require("../utils/cvAccess");
const {
  getOwnedProfile, getFullProfile, recomputeCompletion, FULL_INCLUDE,
} = require("../services/studentProfileService");
const { deleteUploadedFile } = require("../utils/uploadFiles");

const EDITABLE_FIELDS = [
  "firstName", "lastName", "phone", "professionalTitle", "school", "program",
  "level", "city", "region", "country", "dateOfBirth", "bio",
  "linkedinUrl", "githubUrl", "portfolioUrl",
  // Phase 10 — multi-domain
  "domainId", "specializationId",
];

// GET /students/:id — public profile. Sensitive fields (phone, date of
// birth) are stripped here; the owner still sees them via GET /auth/me,
// which is authenticated.
const getStudent = asyncHandler(async (req, res) => {
  const profile = await getFullProfile(req.params.id);
  const publicProfile = profile.toJSON();
  delete publicProfile.userId;
  delete publicProfile.phone;
  delete publicProfile.dateOfBirth;
  if (!(await canAccessCv(req.user, profile))) {
    delete publicProfile.cvUrl;
    delete publicProfile.cvFileName;
    delete publicProfile.cvUploadedAt;
  }
  return sendSuccess(res, { message: "Student profile", data: publicProfile });
});

const updateStudent = asyncHandler(async (req, res) => {
  const profile = await getOwnedProfile(req.params.id, req.user);

  EDITABLE_FIELDS.forEach((field) => {
    if (req.body[field] !== undefined) profile[field] = req.body[field];
  });
  await profile.save();
  await recomputeCompletion(profile.id);

  const full = await getFullProfile(profile.id);
  return sendSuccess(res, { message: "Profile updated", data: full });
});

// Supprime le compte de connexion, le profil, les candidatures et les fichiers.
const deleteStudent = asyncHandler(async (req, res) => {
  const profile = await getOwnedProfile(req.params.id, req.user);
  const applications = await Application.findAll({ where: { studentId: profile.id }, attributes: ["cvUrl"] });
  const files = [profile.cvUrl, profile.photoUrl, ...applications.map((a) => a.cvUrl)].filter(Boolean);

  await sequelize.transaction(async (transaction) => {
    const { userId } = profile;
    await profile.destroy({ transaction });
    await User.destroy({ where: { id: userId }, transaction });
  });

  // Après la base : si la suppression échoue, aucun fichier n'est perdu.
  for (const url of new Set(files)) await deleteUploadedFile(url);

  return sendSuccess(res, { message: "Compte supprimé" });
});

// ── Generic sub-resource CRUD factory ─────────────────────────────
// Educations, experiences, projects and certifications all follow the
// exact same shape (create/update/delete scoped to studentId + ownership
// check), so one factory avoids four nearly-identical copies of the same
// logic drifting apart over time.
function makeSubResourceHandlers(Model, fields, { as } = {}) {
  const create = asyncHandler(async (req, res) => {
    const profile = await getOwnedProfile(req.params.id, req.user);
    const payload = fields.reduce((acc, f) => {
      if (req.body[f] !== undefined) acc[f] = req.body[f];
      return acc;
    }, {});
    const record = await Model.create({ ...payload, studentId: profile.id });
    await recomputeCompletion(profile.id);
    return sendSuccess(res, { statusCode: 201, message: "Created", data: record });
  });

  const update = asyncHandler(async (req, res) => {
    const profile = await getOwnedProfile(req.params.id, req.user);
    const record = await Model.findOne({ where: { id: req.params.subId, studentId: profile.id } });
    if (!record) throw ApiError.notFound("Resource not found");

    fields.forEach((f) => {
      if (req.body[f] !== undefined) record[f] = req.body[f];
    });
    await record.save();
    await recomputeCompletion(profile.id);
    return sendSuccess(res, { message: "Updated", data: record });
  });

  const remove = asyncHandler(async (req, res) => {
    const profile = await getOwnedProfile(req.params.id, req.user);
    const record = await Model.findOne({ where: { id: req.params.subId, studentId: profile.id } });
    if (!record) throw ApiError.notFound("Resource not found");

    await record.destroy();
    await recomputeCompletion(profile.id);
    return sendSuccess(res, { message: "Deleted" });
  });

  return { create, update, remove };
}

const educations = makeSubResourceHandlers(Education, [
  "institution", "degree", "fieldOfStudy", "level", "startDate", "endDate", "current", "description",
]);

const experiences = makeSubResourceHandlers(Experience, [
  "title", "company", "location", "type", "startDate", "endDate", "current", "description",
]);

const projects = makeSubResourceHandlers(Project, [
  "name", "description", "technologies", "date", "githubUrl", "demoUrl", "imageUrl",
]);

const certifications = makeSubResourceHandlers(Certification, [
  "name", "organization", "issueDate", "expiryDate", "verificationUrl", "documentUrl",
]);

// ── Skills & languages: simple add / remove, no update endpoint (spec
// only asks for add + delete for these two) ───────────────────────
const addSkill = asyncHandler(async (req, res) => {
  const profile = await getOwnedProfile(req.params.id, req.user);
  const { name, level } = req.body;
  const [skill] = await StudentSkill.findOrCreate({
    where: { studentId: profile.id, name },
    defaults: { level: level || "INTERMEDIAIRE" },
  });
  if (level && skill.level !== level) {
    skill.level = level;
    await skill.save();
  }
  await recomputeCompletion(profile.id);
  return sendSuccess(res, { statusCode: 201, message: "Skill added", data: skill });
});

const removeSkill = asyncHandler(async (req, res) => {
  const profile = await getOwnedProfile(req.params.id, req.user);
  const deleted = await StudentSkill.destroy({ where: { id: req.params.subId, studentId: profile.id } });
  if (!deleted) throw ApiError.notFound("Skill not found");
  await recomputeCompletion(profile.id);
  return sendSuccess(res, { message: "Skill removed" });
});

const addLanguage = asyncHandler(async (req, res) => {
  const profile = await getOwnedProfile(req.params.id, req.user);
  const { name, level } = req.body;
  const [language] = await StudentLanguage.findOrCreate({
    where: { studentId: profile.id, name },
    defaults: { level: level || "INTERMEDIAIRE" },
  });
  if (level && language.level !== level) {
    language.level = level;
    await language.save();
  }
  await recomputeCompletion(profile.id);
  return sendSuccess(res, { statusCode: 201, message: "Language added", data: language });
});

const removeLanguage = asyncHandler(async (req, res) => {
  const profile = await getOwnedProfile(req.params.id, req.user);
  const deleted = await StudentLanguage.destroy({ where: { id: req.params.subId, studentId: profile.id } });
  if (!deleted) throw ApiError.notFound("Language not found");
  await recomputeCompletion(profile.id);
  return sendSuccess(res, { message: "Language removed" });
});

// ── Internship preferences: single record, upsert-style ───────────
const updatePreferences = asyncHandler(async (req, res) => {
  const profile = await getOwnedProfile(req.params.id, req.user);
  const fields = ["domains", "jobTitles", "regions", "cities", "type", "duration", "workModes", "availableFrom"];
  const payload = fields.reduce((acc, f) => {
    if (req.body[f] !== undefined) acc[f] = req.body[f];
    return acc;
  }, {});

  const [preferences] = await InternshipPreference.findOrCreate({
    where: { studentId: profile.id },
    defaults: payload,
  });
  Object.assign(preferences, payload);
  await preferences.save();
  await recomputeCompletion(profile.id);

  return sendSuccess(res, { message: "Preferences updated", data: preferences });
});

// ── CV & photo uploads ──────────────────────────────────────────────
const downloadCv = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findByPk(req.params.id);
  if (!profile) throw ApiError.notFound("Student profile not found");
  if (!(await canAccessCv(req.user, profile))) throw ApiError.forbidden("Accès au CV non autorisé");
  return sendCv(res, profile, profile.cvUrl);
});

const uploadCv = asyncHandler(async (req, res) => {
  const profile = await getOwnedProfile(req.params.id, req.user);
  if (!req.file) throw ApiError.badRequest("No file uploaded");

  const previousUrl = profile.cvUrl;
  profile.cvUrl = `/uploads/cvs/${req.file.filename}`;
  profile.cvFileName = req.file.originalname;
  profile.cvUploadedAt = new Date();
  try {
    await profile.save();
  } catch (error) {
    await deleteUploadedFile(profile.cvUrl);
    throw error;
  }
  if (previousUrl) await deleteUploadedFile(previousUrl);
  await recomputeCompletion(profile.id);

  return sendSuccess(res, { message: "CV uploaded", data: profile });
});

const deleteCv = asyncHandler(async (req, res) => {
  const profile = await getOwnedProfile(req.params.id, req.user);
  const previousUrl = profile.cvUrl;
  profile.cvUrl = null;
  profile.cvFileName = null;
  profile.cvUploadedAt = null;
  await profile.save();
  if (previousUrl) await deleteUploadedFile(previousUrl);
  await recomputeCompletion(profile.id);

  return sendSuccess(res, { message: "CV removed", data: profile });
});

const uploadPhoto = asyncHandler(async (req, res) => {
  const profile = await getOwnedProfile(req.params.id, req.user);
  if (!req.file) throw ApiError.badRequest("No file uploaded");

  const previousUrl = profile.photoUrl;
  profile.photoUrl = `/uploads/profiles/${req.file.filename}`;
  profile.photoFileName = req.file.originalname;
  try {
    await profile.save();
  } catch (error) {
    await deleteUploadedFile(profile.photoUrl);
    throw error;
  }
  if (previousUrl) await deleteUploadedFile(previousUrl);
  await recomputeCompletion(profile.id);

  return sendSuccess(res, { message: "Photo uploaded", data: profile });
});

const deletePhoto = asyncHandler(async (req, res) => {
  const profile = await getOwnedProfile(req.params.id, req.user);
  const previousUrl = profile.photoUrl;
  profile.photoUrl = null;
  profile.photoFileName = null;
  await profile.save();
  if (previousUrl) await deleteUploadedFile(previousUrl);
  await recomputeCompletion(profile.id);

  return sendSuccess(res, { message: "Photo removed", data: profile });
});

module.exports = {
  getStudent, updateStudent, deleteStudent,
  educations, experiences, projects, certifications,
  addSkill, removeSkill, addLanguage, removeLanguage,
  updatePreferences,
  downloadCv, uploadCv, deleteCv, uploadPhoto, deletePhoto,
};
