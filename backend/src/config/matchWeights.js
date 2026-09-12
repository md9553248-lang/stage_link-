// Single source of truth for the matching algorithm's weights. Change a
// number here — never scatter magic numbers across scoring functions.
// Weights must sum to 100.
const MATCH_WEIGHTS = Object.freeze({
  skills: 40,
  education: 20,
  domain: 15,
  location: 10,
  preferences: 10,
  experience: 5,
});

const MATCH_WEIGHTS_TOTAL = Object.values(MATCH_WEIGHTS).reduce((a, b) => a + b, 0);
if (MATCH_WEIGHTS_TOTAL !== 100) {
  // Fail loudly at boot rather than silently producing a score that isn't
  // out of 100 — a config mistake should never reach production quietly.
  throw new Error(`MATCH_WEIGHTS must sum to 100, got ${MATCH_WEIGHTS_TOTAL}`);
}

// A required skill missing costs more than a nice-to-have one. Expressed
// as a fraction of the "skills" bucket's own internal calculation, not of
// the total 100 — see scoringService.scoreSkills for how it's applied.
const REQUIRED_SKILL_PENALTY_MULTIPLIER = 1;
const NICE_TO_HAVE_SKILL_PENALTY_MULTIPLIER = 0.4;

// Recommendations below this score are not worth surfacing at all.
const DEFAULT_MIN_RECOMMENDATION_SCORE = 30;
const DEFAULT_RECOMMENDATION_LIMIT = 10;

module.exports = {
  MATCH_WEIGHTS,
  REQUIRED_SKILL_PENALTY_MULTIPLIER,
  NICE_TO_HAVE_SKILL_PENALTY_MULTIPLIER,
  DEFAULT_MIN_RECOMMENDATION_SCORE,
  DEFAULT_RECOMMENDATION_LIMIT,
};
