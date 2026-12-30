const router = require("express").Router();
const { getSpecialization } = require("../controllers/domainController");
const { uuidParam } = require("../utils/validators/commonValidators");
const validateRequest = require("../middlewares/validateRequest");

router.get("/stats", require("../controllers/statsController").getPublicStats);
router.use("/auth", require("./authRoutes"));
router.use("/students", require("./studentRoutes"));
router.use("/companies", require("./companyRoutes"));
router.use("/company", require("./companySpaceRoutes"));
router.use("/internships", require("./internshipRoutes"));
router.use("/applications", require("./applicationRoutes"));
router.use("/certificates", require("./internshipCertificateRoutes"));
router.use("/interview-prep", require("./interviewPrepRoutes"));
router.use("/favorites", require("./favoriteRoutes"));
router.use("/cv", require("./cvRoutes"));
router.use("/messages", require("./messageRoutes"));
router.use("/notifications", require("./notificationRoutes"));
router.use("/recommendations", require("./recommendationRoutes"));
router.use("/dashboard", require("./dashboardRoutes"));
// Phase 10 — multi-domain catalogue
router.use("/domains", require("./domainRoutes"));
router.use("/skills", require("./skillRoutes"));
// Phase 11 — admin endpoints (verification review)
router.use("/admin", require("./adminRoutes"));
// GET /specializations/:id — convenience endpoint (avoids deep nesting)
router.get("/specializations/:id", uuidParam(), validateRequest, getSpecialization);

module.exports = router;
