// Mirrors backend/src/config/matchWeights.js — kept in sync manually since
// it's purely used to scale the frontend's breakdown progress bars.
export const MATCH_WEIGHTS = {
  skills: 40,
  education: 20,
  domain: 15,
  location: 10,
  preferences: 10,
  experience: 5,
};

export const MATCH_DIMENSION_LABELS = {
  skills: "Compétences",
  education: "Formation",
  domain: "Domaine",
  location: "Localisation",
  preferences: "Préférences",
  experience: "Expérience",
};
