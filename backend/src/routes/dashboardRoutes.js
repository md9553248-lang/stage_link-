const router = require("express").Router();
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const companyPermissionMiddleware = require("../middlewares/companyPermissionMiddleware");
const { ROLES, COMPANY_ROLES } = require("../utils/constants");
const dashboardController = require("../controllers/dashboardController");

router.get("/candidate", authMiddleware, roleMiddleware(ROLES.STUDENT), dashboardController.getCandidate);
router.get(
  "/company",
  authMiddleware,
  companyPermissionMiddleware(Object.values(COMPANY_ROLES)),
  dashboardController.getCompany
);
router.get("/admin", authMiddleware, roleMiddleware(ROLES.ADMIN), dashboardController.getAdmin);

module.exports = router;