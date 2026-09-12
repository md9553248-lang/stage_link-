const fs = require("fs");
const path = require("path");
const {
  StudentProfile, Education, Experience, Project, Certification,
  StudentSkill, StudentLanguage, InternshipPreference, Domain, Specialization,
} = require("../models");
const ApiError = require("../utils/ApiError");
const { ROLES } = require("../utils/constants");
const { UPLOADS_ROOT } = require("../config/upload");

// Every sub-resource controller needs the same two checks: does the
// profile exist, and is the requester allowed to touch it? Centralizing
// this means a bug fix here fixes every route at once, and no controller
// can accidentally trust a studentId supplied by the client instead of
// verifying it against the authenticated user.
async function getOwnedProfile(studentId, requestUser) {
  const profile = await StudentProfile.findByPk(studentId);
  if (!profile) throw ApiError.notFound("Student profile not found");

  const isOwner = requestUser.role === ROLES.STUDENT && profile.userId === requestUser.id;
  const isAdmin = requestUser.role === ROLES.ADMIN;
  if (!isOwner && !isAdmin) throw ApiError.forbidden("You can only manage your own profile");

  return profile;
}

const FULL_INCLUDE = [
  { model: Education, as: "educations", order: [["startDate", "DESC"]] },
  { model: Experience, as: "experiences" },
  { model: Project, as: "projects" },
  { model: Certification, as: "certifications" },
  { model: StudentSkill, as: "skills" },
  { model: StudentLanguage, as: "languages" },
  { model: InternshipPreference, as: "preferences" },
  { model: Domain, as: "domain", attributes: ["id", "name", "slug", "icon"] },
  { model: Specialization, as: "specialization", attributes: ["id", "name", "slug"] },
];

async function getFullProfile(studentId) {
  const profile = await StudentProfile.findByPk(studentId, { include: FULL_INCLUDE });
  if (!profile) throw ApiError.notFound("Student profile not found");
  return profile;
}

// Recomputes the profile completion percentage from everything currently
// on file. Called after every mutation so the number is always accurate
// without the frontend having to guess.
async function recomputeCompletion(studentId) {
  const profile = await StudentProfile.findByPk(studentId, { include: FULL_INCLUDE });
  if (!profile) return 0;

  const checks = [
    !!profile.photoUrl,
    !!profile.bio,
    !!profile.city && !!profile.region,
    !!profile.professionalTitle,
    profile.educations.length > 0,
    profile.skills.length > 0,
    profile.experiences.length > 0 || profile.projects.length > 0,
    profile.languages.length > 0,
    !!profile.cvUrl,
    !!profile.preferences,
  ];
  const score = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  profile.profileCompletion = score;
  await profile.save();
  return score;
}

function deleteUploadedFile(relativeUrl) {
  if (!relativeUrl) return;
  // relativeUrl looks like "/uploads/cvs/<uuid>.pdf" — resolve it back to
  // an absolute path under the uploads root only, never trusting the
  // stored value to escape that directory.
  const fileName = path.basename(relativeUrl);
  const subfolder = relativeUrl.includes("/cvs/") ? "cvs" : "profiles";
  const absolutePath = path.join(UPLOADS_ROOT, subfolder, fileName);
  fs.unlink(absolutePath, () => {}); // best-effort; a missing file is not an error
}

module.exports = { getOwnedProfile, getFullProfile, recomputeCompletion, deleteUploadedFile, FULL_INCLUDE };
