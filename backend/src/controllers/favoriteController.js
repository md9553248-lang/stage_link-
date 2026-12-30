const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const { Favorite, Internship, StudentProfile, CompanyProfile } = require("../models");
const { ROLES } = require("../utils/constants");
const COMPANY_PUBLIC_ATTRIBUTES = require("../utils/companyPublicAttributes");

async function requireStudentProfile(req) {
  if (req.user.role !== ROLES.STUDENT) throw ApiError.forbidden("Only students can manage favorites");
  const studentProfile = await StudentProfile.findOne({ where: { userId: req.user.id } });
  if (!studentProfile) throw ApiError.badRequest("Complete your student profile first");
  return studentProfile;
}

const addFavorite = asyncHandler(async (req, res) => {
  const studentProfile = await requireStudentProfile(req);
  const { internshipId } = req.params;

  const internship = await Internship.findByPk(internshipId);
  if (!internship) throw ApiError.notFound("Internship not found");

  const [favorite, created] = await Favorite.findOrCreate({
    where: { studentId: studentProfile.id, internshipId },
  });

  return sendSuccess(res, {
    statusCode: created ? 201 : 200,
    message: created ? "Internship added to favorites" : "Internship already in favorites",
    data: favorite,
  });
});

const listFavorites = asyncHandler(async (req, res) => {
  const studentProfile = await requireStudentProfile(req);

  const favorites = await Favorite.findAll({
    where: { studentId: studentProfile.id },
    include: [{
      model: Internship,
      as: "internship",
      include: [{ model: CompanyProfile, as: "company", attributes: COMPANY_PUBLIC_ATTRIBUTES }],
    }],
    order: [["createdAt", "DESC"]],
  });

  return sendSuccess(res, { message: "Favorites", data: favorites });
});

const removeFavorite = asyncHandler(async (req, res) => {
  const studentProfile = await requireStudentProfile(req);
  const { internshipId } = req.params;

  const deleted = await Favorite.destroy({
    where: { studentId: studentProfile.id, internshipId },
  });

  if (!deleted) throw ApiError.notFound("Favorite not found");

  return sendSuccess(res, { message: "Internship removed from favorites" });
});

module.exports = { addFavorite, listFavorites, removeFavorite };
