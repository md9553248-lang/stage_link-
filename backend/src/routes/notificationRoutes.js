const router = require("express").Router();
const notificationController = require("../controllers/notificationController");
const authMiddleware = require("../middlewares/authMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const { uuidParam } = require("../utils/validators/commonValidators");

router.use(authMiddleware);

router.get("/", notificationController.listNotifications);
router.patch("/:id/read", uuidParam(), validateRequest, notificationController.markAsRead);

module.exports = router;
