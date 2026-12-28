const fs = require("fs");
const path = require("path");
const { Op } = require("sequelize");
const { Application } = require("../models");
const ApiError = require("./ApiError");
const { ROLES, APPLICATION_STATUSES } = require("./constants");
const { getCompanyContext } = require("./companyContext");
const { UPLOADS_ROOT } = require("../config/upload");

// CV visible par : son propriétaire, un admin, ou une entreprise qui a reçu une
// candidature (non retirée) de cet étudiant.
async function canAccessCv(user, student) {
  if (!user) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (user.role === ROLES.STUDENT) return student.userId === user.id;
  const context = await getCompanyContext(user.id);
  if (!context) return false;
  const count = await Application.count({
    where: {
      studentId: student.id,
      companyId: context.company.id,
      status: { [Op.ne]: APPLICATION_STATUSES.WITHDRAWN },
    },
  });
  return count > 0;
}

function sendCv(res, student, cvUrl) {
  // Si l'ancien fichier d'une candidature a été remplacé, on sert le CV actuel.
  const file = [cvUrl, student.cvUrl]
    .filter(Boolean)
    .map((url) => path.join(UPLOADS_ROOT, "cvs", path.basename(url)))
    .find((p) => fs.existsSync(p));
  if (!file) throw ApiError.notFound("CV introuvable");
  res.setHeader("Cache-Control", "private, no-store");
  return res.download(file, student.cvFileName || "CV.pdf");
}

module.exports = { canAccessCv, sendCv };
