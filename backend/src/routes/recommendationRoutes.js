const router = require("express").Router();
const recommendationController = require("../controllers/recommendationController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const { ROLES } = require("../utils/constants");

router.use(authMiddleware, roleMiddleware(ROLES.STUDENT));

// GET /recommendations/internships?minScore=&domain=&region=&type=&workMode=&sort=&limit=
router.get("/internships", recommendationController.getInternshipRecommendations);

module.exports = router;
