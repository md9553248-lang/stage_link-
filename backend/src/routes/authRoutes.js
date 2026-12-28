const router = require("express").Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../middlewares/authMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const { loginLimiter, mailLimiter } = require("../middlewares/rateLimiter");
const { registerValidator, loginValidator, forgotValidator, resetValidator } = require("../utils/validators/authValidators");

router.post("/register", registerValidator, validateRequest, authController.register);
router.post("/login", loginLimiter, loginValidator, validateRequest, authController.login);
router.get("/me", authMiddleware, authController.me);

router.post("/forgot-password", mailLimiter, forgotValidator, validateRequest, authController.forgotPassword);
router.post("/reset-password", loginLimiter, resetValidator, validateRequest, authController.resetPassword);
router.post("/verify-email", loginLimiter, authController.verifyEmail);
router.post("/resend-verification", authMiddleware, mailLimiter, authController.resendVerification);

module.exports = router;
