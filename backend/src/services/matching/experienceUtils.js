// Sums a student's total professional/internship/project experience in
// months from their Experience records — used as a rough signal against
// an internship's recommended minimum experience.
function totalExperienceMonths(experiences = []) {
  const now = new Date();
  return experiences.reduce((total, exp) => {
    if (!exp.startDate) return total;
    const start = new Date(exp.startDate);
    const end = exp.current || !exp.endDate ? now : new Date(exp.endDate);
    const months = Math.max(
      0,
      (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
    );
    return total + months;
  }, 0);
}

module.exports = { totalExperienceMonths };
