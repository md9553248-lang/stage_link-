const fs = require("fs");
const path = require("path");
const { UPLOADS_ROOT } = require("../config/upload");

const UPLOAD_FOLDERS = ["cvs", "profiles", "logos", "private_docs"];

async function deleteUploadedFile(relativeUrl, expectedFolder) {
  if (!relativeUrl) return;

  const normalizedUrl = relativeUrl.replace(/\\/g, "/");
  const storedFolder = normalizedUrl.match(/(?:^|\/)uploads\/(cvs|profiles|logos|private_docs)\//)?.[1];
  const folder = expectedFolder || storedFolder;
  if (!UPLOAD_FOLDERS.includes(folder) || (storedFolder && storedFolder !== folder)) {
    throw new Error("Chemin de fichier uploadé invalide.");
  }

  const fileName = path.basename(normalizedUrl);
  if (!fileName || fileName === "." || fileName === "..") {
    throw new Error("Nom de fichier uploadé invalide.");
  }

  try {
    await fs.promises.unlink(path.join(UPLOADS_ROOT, folder, fileName));
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Échec de suppression d'un fichier uploadé :", error);
    }
  }
}

module.exports = { deleteUploadedFile };
