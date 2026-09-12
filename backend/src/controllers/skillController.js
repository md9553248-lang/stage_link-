const { Op } = require("sequelize");
const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const { Skill } = require("../models");
const authMiddleware = require("../middlewares/authMiddleware");

// GET /skills?q=&category=&limit= — search the skill catalogue
const listSkills = asyncHandler(async (req, res) => {
  const { q, category, limit = 20 } = req.query;
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

  const where = { isActive: true };

  if (q && q.trim()) {
    where.name = { [Op.like]: `%${q.trim()}%` };
  }
  if (category) {
    const validCategories = ["TECHNIQUE", "PROFESSIONNELLE", "LINGUISTIQUE", "OUTIL", "AUTRE"];
    if (validCategories.includes(category)) where.category = category;
  }

  const skills = await Skill.findAll({
    where,
    order: [["name", "ASC"]],
    limit: limitNum,
    attributes: ["id", "name", "slug", "category"],
  });

  return sendSuccess(res, { message: "Skills", data: skills });
});

// POST /skills — create a custom skill (authenticated users only)
// A user who can't find their skill in the catalogue can add it.
const createSkill = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) throw ApiError.badRequest("name is required");

  const trimmedName = name.trim();
  // Normalise slug: lowercase, replace spaces/special chars
  const slug = trimmedName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const [skill] = await Skill.findOrCreate({
    where: { slug },
    defaults: { name: trimmedName, slug, category: req.body.category || "AUTRE", isActive: true },
  });

  return sendSuccess(res, { statusCode: 201, message: "Skill", data: skill });
});

module.exports = { listSkills, createSkill };
