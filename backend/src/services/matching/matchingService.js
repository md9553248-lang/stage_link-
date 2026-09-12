const { MATCH_WEIGHTS } = require("../../config/matchWeights");
const { totalExperienceMonths } = require("./experienceUtils");
const {
  scoreSkills, scoreEducation, scoreDomain, scoreLocation, scorePreferences, scoreExperience,
} = require("./scoringService");

// The single entry point every controller should call. Takes a fully
// loaded StudentProfile (with its skills/educations/experiences/
// preferences included) and an Internship, and returns a score out of
// 100 plus everything needed to explain it to the person looking at it.
function calculateMatch(studentProfile, internship) {
  const skills = scoreSkills(
    studentProfile.skills || [],
    internship.skillsRequired || [],
    internship.skillsNiceToHave || []
  );

  const latestEducation = [...(studentProfile.educations || [])].sort(
    (a, b) => new Date(b.startDate || 0) - new Date(a.startDate || 0)
  )[0];
  const studentLevel = latestEducation?.level || studentProfile.level;
  const education = scoreEducation(studentLevel, internship.requiredLevel);

  const preferences = studentProfile.preferences;
  const domain = scoreDomain(
    preferences?.domains || [],
    latestEducation?.fieldOfStudy || studentProfile.program,
    internship.domain,
    // Phase 10: explicit domain name from StudentProfile.domainId association
    studentProfile.domain?.name || null
  );

  const location = scoreLocation(
    {
      studentCity: studentProfile.city,
      studentRegion: studentProfile.region,
      preferredRegions: preferences?.regions || [],
      preferredCities: preferences?.cities || [],
    },
    internship
  );

  const preferencesScore = scorePreferences(preferences, internship);

  const studentMonths = totalExperienceMonths(studentProfile.experiences || []);
  const experience = scoreExperience(studentMonths, internship.minExperienceMonths);

  const breakdown = {
    skills: round(skills.ratio * MATCH_WEIGHTS.skills),
    education: round(education.ratio * MATCH_WEIGHTS.education),
    domain: round(domain.ratio * MATCH_WEIGHTS.domain),
    location: round(location.ratio * MATCH_WEIGHTS.location),
    preferences: round(preferencesScore.ratio * MATCH_WEIGHTS.preferences),
    experience: round(experience.ratio * MATCH_WEIGHTS.experience),
  };

  const score = Object.values(breakdown).reduce((a, b) => a + b, 0);

  const strengths = [];
  const missing = [];

  skills.matched.forEach((s) => strengths.push(s));
  skills.matchedNiceToHave.forEach((s) => strengths.push(s));
  if (education.matched) strengths.push("Formation correspondante");
  if (domain.matched) strengths.push("Domaine correspondant");
  if (location.matched) strengths.push(location.reason || "Localisation compatible");
  if (preferencesScore.matched) strengths.push("Préférences compatibles");
  if (experience.matched && internship.minExperienceMonths) strengths.push("Expérience suffisante");

  skills.missing.forEach((s) => missing.push(s));
  if (!education.matched && internship.requiredLevel) missing.push(`Niveau ${internship.requiredLevel} recommandé`);
  if (!domain.matched) missing.push("Domaine différent");
  if (!location.matched) missing.push("Localisation éloignée");
  if (!experience.matched && internship.minExperienceMonths) missing.push("Expérience professionnelle limitée");

  return {
    score: Math.round(score),
    breakdown: {
      skills: Math.round(breakdown.skills),
      education: Math.round(breakdown.education),
      domain: Math.round(breakdown.domain),
      location: Math.round(breakdown.location),
      preferences: Math.round(breakdown.preferences),
      experience: Math.round(breakdown.experience),
    },
    ratios: {
      skills: skills.ratio,
      education: education.ratio,
      domain: domain.ratio,
      location: location.ratio,
      preferences: preferencesScore.ratio,
      experience: experience.ratio,
    },
    strengths,
    missingSkills: skills.missing,
    missingNiceToHaveSkills: skills.missingNiceToHave,
    missing,
  };
}

function round(n) {
  return Math.round(n * 100) / 100;
}

module.exports = { calculateMatch };
