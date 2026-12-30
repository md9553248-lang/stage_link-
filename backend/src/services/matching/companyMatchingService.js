const { StudentProfile } = require("../../models");
const { FULL_INCLUDE } = require("../studentProfileService");
const { calculateMatch } = require("./matchingService");

function sanitizeStudent(student) {
  const plain = student.toJSON();
  delete plain.userId;
  delete plain.phone;
  delete plain.dateOfBirth;
  return plain;
}

async function rankCandidatesForInternships(internships, limit = 5) {
  if (!internships.length) return [];

  const students = await StudentProfile.findAll({ include: FULL_INCLUDE });
  return internships
    .flatMap((internship) => students.map((student) => ({
      student: sanitizeStudent(student),
      internship: { id: internship.id, title: internship.title },
      ...calculateMatch(student, internship),
    })))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

module.exports = { rankCandidatesForInternships };