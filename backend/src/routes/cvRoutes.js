const router = require("express").Router();
const cvController = require("../controllers/cvController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const { ROLES } = require("../utils/constants");

// Aucun identifiant dans l'adresse : chacun n'accède qu'à son propre CV.
router.use(authMiddleware, roleMiddleware(ROLES.STUDENT));

router.get("/", cvController.getCv);
router.put("/", cvController.saveCv);
router.post("/pdf", cvController.generate);
router.post("/use", cvController.useCv);

module.exports = router;
