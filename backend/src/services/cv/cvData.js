const path = require("path");
const fs = require("fs");
const { StudentProfile, User, CvSetting } = require("../../models");
const { FULL_INCLUDE } = require("../studentProfileService");
const { UPLOADS_ROOT } = require("../../config/upload");
const ApiError = require("../../utils/ApiError");

const TEMPLATES = ["classique", "moderne", "compact"];
const SECTIONS = ["experiences", "educations", "projects", "certifications", "skills", "languages"];
const DEFAULTS = { template: "classique", title: "", summary: "", hidden: [], showPhoto: true, showBirthDate: false };

// On ne garde que des réglages connus, quoi que le navigateur envoie.
function cleanOptions(input = {}) {
  const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
  return {
    template: TEMPLATES.includes(input.template) ? input.template : DEFAULTS.template,
    title: text(input.title, 120),
    summary: text(input.summary, 900),
    hidden: Array.isArray(input.hidden) ? input.hidden.filter((v) => typeof v === "string").slice(0, 200) : [],
    showPhoto: input.showPhoto !== false,
    showBirthDate: input.showBirthDate === true,
  };
}

async function loadProfile(userId) {
  const profile = await StudentProfile.findOne({
    where: { userId },
    include: [...FULL_INCLUDE, { model: User, as: "user", attributes: ["email"] }],
  });
  if (!profile) throw ApiError.notFound("Profil étudiant introuvable");
  return profile;
}

async function loadOptions(studentId) {
  const saved = await CvSetting.findByPk(studentId);
  return cleanOptions(saved ? saved.options : DEFAULTS);
}

const newestFirst = (a, b) =>
  String(b.startDate || b.date || b.issueDate || "").localeCompare(String(a.startDate || a.date || a.issueDate || ""));

// Chemin de la photo si le PDF sait la lire (JPG ou PNG).
function photoFile(profile) {
  if (!profile.photoUrl || !/\.(jpe?g|png)$/i.test(profile.photoUrl)) return null;
  const file = path.join(UPLOADS_ROOT, "profiles", path.basename(profile.photoUrl));
  return fs.existsSync(file) ? file : null;
}

function buildCv(profile, options) {
  const plain = profile.toJSON();
  const visible = (section) =>
    options.hidden.includes(section)
      ? []
      : (plain[section] || []).filter((item) => !options.hidden.includes(item.id)).sort(newestFirst);

  const cv = {
    template: options.template,
    name: `${plain.firstName || ""} ${plain.lastName || ""}`.trim(),
    title: options.title || plain.professionalTitle || [plain.level, plain.program].filter(Boolean).join(" "),
    summary: options.summary || plain.bio || "",
    email: plain.user?.email,
    phone: plain.phone,
    location: [plain.city, plain.region, plain.country].filter(Boolean).join(", "),
    birthDate: options.showBirthDate ? plain.dateOfBirth : null,
    links: [plain.linkedinUrl, plain.githubUrl, plain.portfolioUrl].filter(Boolean),
    photo: options.showPhoto ? photoFile(profile) : null,
  };
  SECTIONS.forEach((section) => {
    cv[section] = visible(section);
  });
  return cv;
}

// Ce qui manque au profil : on le signale, on n'invente rien.
function warnings(profile) {
  const list = [];
  if (!profile.phone) list.push("Ajoutez votre numéro de téléphone.");
  if (!profile.educations?.length) list.push("Ajoutez au moins une formation.");
  if (!profile.skills?.length) list.push("Ajoutez vos compétences.");
  if (!profile.experiences?.length && !profile.projects?.length) list.push("Ajoutez une expérience ou un projet.");
  if (profile.photoUrl && !photoFile(profile)) list.push("Votre photo n'apparaîtra pas : envoyez-la au format JPG ou PNG.");
  return list;
}

module.exports = { SECTIONS, cleanOptions, loadProfile, loadOptions, buildCv, warnings };
