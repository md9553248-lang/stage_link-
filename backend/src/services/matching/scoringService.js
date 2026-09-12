const { normalizeSkillName } = require("./skillUtils");

const LEVEL_MULTIPLIER = {
  DEBUTANT: 0.6,
  INTERMEDIAIRE: 0.8,
  AVANCE: 1,
  EXPERT: 1,
};

// Full hierarchy — lower index = lower level. Unknown levels produce a
// neutral ratio (0.6) rather than a hard zero so a Bac+5 candidate is
// never completely rejected for a "Bac+2 recommended" internship.
const STUDY_LEVEL_ORDER = [
  "CAP / BEP",
  "Baccalauréat",
  "BTS",
  "DUT",
  "Licence 1",
  "Licence 2",
  "Licence 3",
  "Licence (général)",
  "Master 1",
  "Master 2",
  "Master (général)",
  "Doctorat",
];

// ── Skills (largest bucket) ─────────────────────────────────────────
// Required skills count for more than nice-to-have ones, and a skill the
// student rates themselves highly at counts for more than one they only
// just started learning — see section 5/6 of the Phase 7 spec.
function scoreSkills(studentSkills, requiredSkills = [], niceToHaveSkills = []) {
  const studentByName = new Map(studentSkills.map((s) => [normalizeSkillName(s.name), s]));

  const matched = [];
  const missing = [];
  let requiredPoints = 0;
  for (const skill of requiredSkills) {
    const owned = studentByName.get(normalizeSkillName(skill));
    if (owned) {
      requiredPoints += LEVEL_MULTIPLIER[owned.level] ?? 0.7;
      matched.push(skill);
    } else {
      missing.push(skill);
    }
  }

  const matchedNiceToHave = [];
  const missingNiceToHave = [];
  let nicePoints = 0;
  for (const skill of niceToHaveSkills) {
    const owned = studentByName.get(normalizeSkillName(skill));
    if (owned) {
      nicePoints += LEVEL_MULTIPLIER[owned.level] ?? 0.7;
      matchedNiceToHave.push(skill);
    } else {
      missingNiceToHave.push(skill);
    }
  }

  const requiredRatio = requiredSkills.length ? requiredPoints / requiredSkills.length : 1;
  const niceRatio = niceToHaveSkills.length ? nicePoints / niceToHaveSkills.length : 1;
  // Required skills dominate the bucket; nice-to-have only nudges it.
  const ratio = requiredSkills.length ? requiredRatio * 0.8 + niceRatio * 0.2 : niceRatio;

  return { ratio: clamp01(ratio), matched, missing, matchedNiceToHave, missingNiceToHave };
}

// ── Education / study level ─────────────────────────────────────────
function scoreEducation(studentLevel, requiredLevel) {
  if (!requiredLevel) return { ratio: 1, matched: true };

  const studentIdx = STUDY_LEVEL_ORDER.indexOf(studentLevel);
  const requiredIdx = STUDY_LEVEL_ORDER.indexOf(requiredLevel);
  if (studentIdx === -1 || requiredIdx === -1) return { ratio: 0.6, matched: false };

  const distance = Math.abs(studentIdx - requiredIdx);
  // Exact level: full credit. One step off (e.g. L3 vs required L2): still
  // strong. Further away: tapers off but never hits zero — a very
  // qualified student is not a bad fit for a lower-level internship.
  const ratio = distance === 0 ? 1 : Math.max(0.4, 1 - distance * 0.25);
  return { ratio, matched: distance === 0 };
}

// ── Domain ────────────────────────────────────────────────────────
// preferredDomains: string array from InternshipPreference.domains
// studentProgram: free text from StudentProfile.program / Education.fieldOfStudy
// studentDomainName: name of the Domain record linked via StudentProfile.domainId (Phase 10)
function scoreDomain(preferredDomains = [], studentProgram, internshipDomain, studentDomainName) {
  if (!internshipDomain) return { ratio: 0.5, matched: false };

  const normalizedTarget = internshipDomain.toLowerCase();

  // 1. Explicit domain match (Phase 10 — highest confidence)
  if (studentDomainName) {
    if (studentDomainName.toLowerCase() === normalizedTarget) {
      return { ratio: 1, matched: true };
    }
    // If student has a declared domain and it doesn't match, return 0 (incompatible)
    return { ratio: 0, matched: false };
  }

  // 2. Preferred domains from InternshipPreference
  if (preferredDomains && preferredDomains.length > 0) {
    if (preferredDomains.some((d) => d.toLowerCase() === normalizedTarget)) {
      return { ratio: 1, matched: true };
    }
    return { ratio: 0, matched: false };
  }

  // 3. Infer from program / field of study (legacy, kept for backward compat)
  if (studentProgram && studentProgram.toLowerCase().includes(normalizedTarget)) {
    return { ratio: 0.85, matched: true };
  }
  if (studentProgram && normalizedTarget.includes(studentProgram.toLowerCase())) {
    return { ratio: 0.7, matched: true };
  }

  return { ratio: 0.2, matched: false };
}

// ── Location ─────────────────────────────────────────────────────
function scoreLocation({ studentCity, studentRegion, preferredRegions = [], preferredCities = [] }, internship) {
  if (internship.workMode === "TELETRAVAIL") return { ratio: 1, matched: true, reason: "Télétravail" };

  const region = internship.region;
  if (preferredCities.length && studentCity && preferredCities.some((c) => c.toLowerCase() === studentCity.toLowerCase())) {
    return { ratio: 1, matched: true, reason: "Ville" };
  }
  if (preferredRegions.some((r) => r.toLowerCase() === (region || "").toLowerCase())) {
    return { ratio: 1, matched: true, reason: "Région souhaitée" };
  }
  if (studentRegion && region && studentRegion.toLowerCase() === region.toLowerCase()) {
    return { ratio: 0.9, matched: true, reason: "Même région" };
  }
  if (internship.workMode === "HYBRIDE") return { ratio: 0.6, matched: false, reason: "Hybride" };
  return { ratio: 0.3, matched: false, reason: null };
}

// ── Preferences (type, duration, work mode) ─────────────────────────
function scorePreferences(preferences, internship) {
  if (!preferences) return { ratio: 0.5, matched: false }; // neutral, not zero — see section 25

  const subScores = [];

  if (preferences.type) subScores.push(preferences.type === internship.type ? 1 : 0.3);
  if (preferences.workModes?.length) {
    subScores.push(preferences.workModes.includes(internship.workMode) ? 1 : 0.4);
  }
  if (preferences.duration) {
    const wanted = parseInt(preferences.duration, 10);
    const offered = parseInt(internship.duration, 10);
    if (Number.isFinite(wanted) && Number.isFinite(offered)) {
      const distance = Math.abs(wanted - offered);
      subScores.push(distance === 0 ? 1 : Math.max(0.3, 1 - distance * 0.2));
    }
  }

  if (subScores.length === 0) return { ratio: 0.5, matched: false };
  const ratio = subScores.reduce((a, b) => a + b, 0) / subScores.length;
  return { ratio, matched: ratio >= 0.8 };
}

// ── Experience ───────────────────────────────────────────────────
function scoreExperience(studentMonths, minExperienceMonths) {
  if (!minExperienceMonths) return { ratio: 1, matched: true };
  const ratio = 0.3 + 0.7 * Math.min(1, studentMonths / minExperienceMonths);
  return { ratio: clamp01(ratio), matched: studentMonths >= minExperienceMonths };
}

function clamp01(n) {
  return Math.max(0, Math.min(1, n));
}

module.exports = {
  scoreSkills,
  scoreEducation,
  scoreDomain,
  scoreLocation,
  scorePreferences,
  scoreExperience,
  STUDY_LEVEL_ORDER,
};
