const router = require("express").Router();
const companyController = require("../controllers/companyController");
const applicationController = require("../controllers/applicationController");
const authMiddleware = require("../middlewares/authMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const { uuidParam } = require("../utils/validators/commonValidators");
const { createSpontaneousRequestValidator } = require("../utils/validators/applicationValidators");

// GET /companies/:idOrSlug — public profile
router.get("/", companyController.listCompanies);
router.get("/:id", companyController.getCompany);
router.put("/:id", authMiddleware, uuidParam(), validateRequest, companyController.updateCompany);
router.delete("/:id", authMiddleware, uuidParam(), validateRequest, companyController.deleteCompany);

// POST /companies/:companyId/stage-requests — a student's spontaneous
// application to a company, independent of any published internship.
router.post(
  "/:companyId/stage-requests",
  authMiddleware,
  uuidParam("companyId"),
  createSpontaneousRequestValidator,
  validateRequest,
  applicationController.createSpontaneousRequest
);

module.exports = router;
