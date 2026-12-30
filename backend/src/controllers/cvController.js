const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { CvSetting } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const { UPLOADS_ROOT } = require("../config/upload");
const { recomputeCompletion } = require("../services/studentProfileService");
const { deleteUploadedFile } = require("../utils/uploadFiles");
const { SECTIONS, cleanOptions, loadProfile, loadOptions, buildCv, warnings } = require("../services/cv/cvData");
const { renderToBuffer } = require("../services/cv/renderCv");

const fileName = (cv) => `CV_${cv.name.replace(/[^\p{L}\p{N}]+/gu, "_") || "StageLink"}.pdf`;

const label = {
  experiences: (i) => [i.title, i.company],
  educations: (i) => [i.degree, i.institution],
  projects: (i) => [i.name],
  certifications: (i) => [i.name, i.organization],
  skills: (i) => [i.name],
  languages: (i) => [i.name],
};

const getCv = asyncHandler(async (req, res) => {
  const profile = await loadProfile(req.user.id);
  const sections = {};
  SECTIONS.forEach((key) => {
    sections[key] = (profile[key] || []).map((item) => ({ id: item.id, label: label[key](item).filter(Boolean).join(" – ") }));
  });
  return sendSuccess(res, {
    message: "CV",
    data: {
      options: await loadOptions(profile.id),
      sections,
      warnings: warnings(profile),
      defaults: { title: profile.professionalTitle || "", summary: profile.bio || "" },
      currentCv: profile.cvFileName || null,
    },
  });
});

const saveCv = asyncHandler(async (req, res) => {
  const profile = await loadProfile(req.user.id);
  const options = cleanOptions(req.body);
  await CvSetting.upsert({ studentId: profile.id, options });
  return sendSuccess(res, { message: "Réglages enregistrés", data: options });
});

// L'aperçu utilise les réglages affichés, même s'ils ne sont pas encore enregistrés.
const generate = asyncHandler(async (req, res) => {
  const profile = await loadProfile(req.user.id);
  const cv = buildCv(profile, cleanOptions(req.body));
  const pdf = await renderToBuffer(cv);
  res.set({
    "Content-Type": "application/pdf",
    "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(fileName(cv))}`,
    "Cache-Control": "private, no-store",
  });
  return res.send(pdf);
});

// Remplace le CV du profil (celui joint aux candidatures).
const useCv = asyncHandler(async (req, res) => {
  const profile = await loadProfile(req.user.id);
  const options = cleanOptions(req.body);
  const cv = buildCv(profile, options);
  const name = `cv-${crypto.randomBytes(16).toString("hex")}.pdf`;
  await fs.promises.writeFile(path.join(UPLOADS_ROOT, "cvs", name), await renderToBuffer(cv));

  const previous = profile.cvUrl;
  try {
    await profile.update({ cvUrl: `/uploads/cvs/${name}`, cvFileName: fileName(cv), cvUploadedAt: new Date() });
  } catch (error) {
    await deleteUploadedFile(`/uploads/cvs/${name}`);
    throw error;
  }
  // L'ancien fichier n'est effacé qu'une fois le nouveau enregistré.
  if (previous) await deleteUploadedFile(previous);
  await CvSetting.upsert({ studentId: profile.id, options });
  await recomputeCompletion(profile.id);
  return sendSuccess(res, { message: "Ce CV sera joint à vos prochaines candidatures.", data: { fileName: fileName(cv) } });
});

module.exports = { getCv, saveCv, generate, useCv };
