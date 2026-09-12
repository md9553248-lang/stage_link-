const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const { StudentProfile } = require("../models");
const { getRecommendationsForStudent } = require("../services/matching/recommendationService");
const { FULL_INCLUDE } = require("../services/studentProfileService");

// GET /recommendations/internships — ranked internships for the
// authenticated student, honoring their own preferences and filters.
const getInternshipRecommendations = asyncHandler(async (req, res) => {
  const studentProfile = await StudentProfile.findOne({ where: { userId: req.user.id }, include: FULL_INCLUDE });
  if (!studentProfile) throw ApiError.badRequest("Complete your student profile to get recommendations");

  const recommendations = await getRecommendationsForStudent(studentProfile, req.query);

  return sendSuccess(res, {
    message: "Recommended internships",
    data: recommendations,
    pagination: null,
  });
});

module.exports = { getInternshipRecommendations };
