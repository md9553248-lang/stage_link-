const router = require("express").Router();
const favoriteController = require("../controllers/favoriteController");
const authMiddleware = require("../middlewares/authMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const { uuidParam } = require("../utils/validators/commonValidators");

router.use(authMiddleware);

router.post("/:internshipId", uuidParam("internshipId"), validateRequest, favoriteController.addFavorite);
router.get("/", favoriteController.listFavorites);
router.delete("/:internshipId", uuidParam("internshipId"), validateRequest, favoriteController.removeFavorite);

module.exports = router;
