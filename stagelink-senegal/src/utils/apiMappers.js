// The backend stores `type` and `workMode` as fixed enum codes
// (STAGE_PROFESSIONNEL, HYBRIDE, ...), while the frontend displays and
// collects French labels ("Stage professionnel", "Hybride", ...). These
// maps convert between the two at the service boundary, so every page can
// keep working with the same labels as before.

export const TYPE_LABEL_TO_CODE = {
  "Stage académique": "STAGE_ACADEMIQUE",
  "Stage professionnel": "STAGE_PROFESSIONNEL",
  "Stage pré-emploi": "STAGE_PRE_EMPLOI",
};

export const TYPE_CODE_TO_LABEL = Object.fromEntries(
  Object.entries(TYPE_LABEL_TO_CODE).map(([label, code]) => [code, label])
);

export const WORK_MODE_LABEL_TO_CODE = {
  "Sur site": "SUR_SITE",
  Hybride: "HYBRIDE",
  Télétravail: "TELETRAVAIL",
};

export const WORK_MODE_CODE_TO_LABEL = Object.fromEntries(
  Object.entries(WORK_MODE_LABEL_TO_CODE).map(([label, code]) => [code, label])
);

export function labelToTypeCode(label) {
  return TYPE_LABEL_TO_CODE[label] || label;
}
export function typeCodeToLabel(code) {
  return TYPE_CODE_TO_LABEL[code] || code;
}
export function labelToWorkModeCode(label) {
  return WORK_MODE_LABEL_TO_CODE[label] || label;
}
export function workModeCodeToLabel(code) {
  return WORK_MODE_CODE_TO_LABEL[code] || code;
}

// Normalizes one internship object coming from the API into the shape the
// existing UI components already expect (French labels, flat company info).
export function normalizeInternship(raw) {
  if (!raw) return raw;
  const company = raw.company || {};
  return {
    id: raw.id,
    title: raw.title,
    description: raw.description,
    missions: raw.missions || [],
    skillsRequired: raw.skillsRequired || [],
    skillsNiceToHave: raw.skillsNiceToHave || [],
    benefits: raw.benefits || [],
    region: raw.region,
    domain: raw.domain,
    type: typeCodeToLabel(raw.type),
    workMode: workModeCodeToLabel(raw.workMode),
    duration: raw.duration,
    requiredLevel: raw.requiredLevel || null,
    minExperienceMonths: raw.minExperienceMonths ?? null,
    status: raw.status,
    companyId: raw.companyId,
    createdAt: raw.createdAt,
    postedDaysAgo: raw.createdAt
      ? Math.max(0, Math.floor((Date.now() - new Date(raw.createdAt).getTime()) / 86400000))
      : 0,
    isNew: raw.createdAt
      ? (Date.now() - new Date(raw.createdAt).getTime()) / 86400000 <= 5
      : false,
    isPopular: false,
    company: {
      id: company.id,
      name: company.name || "Entreprise",
      logoUrl: company.logoUrl || null,
      sector: company.sector,
      location: company.location,
      initials: initialsFromName(company.name),
      color: colorFromString(company.id || company.name || "?"),
    },
  };
}

export function initialsFromName(name = "?") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";
}

const PALETTE = ["#146B47", "#1A7D54", "#0D4A30", "#C9852A", "#1F9463"];
export function colorFromString(str = "") {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

// Uploaded files (CV, profile photos) are returned as paths relative to the
// backend's origin (e.g. "/uploads/cvs/xyz.pdf"), not the API base (which
// includes the /api/v1 prefix). This resolves them to absolute URLs.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
const BACKEND_ORIGIN = API_URL.replace(/\/api\/v1\/?$/, "");
export function assetUrl(relativePath) {
  if (!relativePath) return null;
  if (relativePath.startsWith("http")) return relativePath;
  return `${BACKEND_ORIGIN}${relativePath}`;
}
