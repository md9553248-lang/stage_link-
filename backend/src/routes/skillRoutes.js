const router = require("express").Router();
const { query, body } = require("express-validator");
const validateRequest = require("../middlewares/validateRequest");
const authMiddleware = require("../middlewares/authMiddleware");
const { listSkills, createSkill } = require("../controllers/skillController");

// GET /skills?q=&category=&limit=
router.get(
  "/",
  [
    query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit must be between 1 and 100"),
    query("category")
      .optional()
      .isIn(["TECHNIQUE", "PROFESSIONNELLE", "LINGUISTIQUE", "OUTIL", "AUTRE"])
      .withMessage("category invalide"),
  ],
  validateRequest,
  listSkills
);

// POST /skills — authenticated, creates a custom skill if not already in catalogue
router.post(
  "/",
  authMiddleware,
  [body("name").trim().notEmpty().withMessage("name is required")],
  validateRequest,
  createSkill
);

module.exports = router;
