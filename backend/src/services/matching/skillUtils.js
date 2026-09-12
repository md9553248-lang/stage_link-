// Skill names are free text ("JavaScript", "javascript", " JavaScript ")
// so every comparison goes through this single normalizer — this is the
// one place that decides two skill names are "the same".
function normalizeSkillName(name) {
  return (name || "").trim().toLowerCase();
}

function dedupeSkillNames(names) {
  const seen = new Set();
  const result = [];
  for (const name of names) {
    const key = normalizeSkillName(name);
    if (key && !seen.has(key)) {
      seen.add(key);
      result.push(name);
    }
  }
  return result;
}

module.exports = { normalizeSkillName, dedupeSkillNames };
