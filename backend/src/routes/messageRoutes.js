const router = require("express").Router();
const { body } = require("express-validator");
const messageController = require("../controllers/messageController");
const authMiddleware = require("../middlewares/authMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const { messagingLimiter, sendMessageLimiter } = require("../middlewares/rateLimiter");
const { uuidParam } = require("../utils/validators/commonValidators");

const bodyValidator = body("body")
  .isString()
  .bail()
  .trim()
  .isLength({ min: 1, max: 2000 })
  .withMessage("Le message doit contenir entre 1 et 2000 caractères");

router.use(messagingLimiter, authMiddleware);

router.get("/", messageController.listConversations);
router.get("/unread-count", messageController.unreadCount);
router.get("/:id", uuidParam(), validateRequest, messageController.getConversation);
router.post("/:id", sendMessageLimiter, uuidParam(), bodyValidator, validateRequest, messageController.sendMessage);
router.patch("/:id/read", uuidParam(), validateRequest, messageController.markRead);

module.exports = router;
