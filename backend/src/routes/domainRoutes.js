const router = require("express").Router();
const { uuidParam } = require("../utils/validators/commonValidators");
const validateRequest = require("../middlewares/validateRequest");
const { listDomains, getDomain, getDomainSpecializations, getSpecialization } = require("../controllers/domainController");

// GET /domains
router.get("/", listDomains);

// GET /domains/:id
router.get("/:id", uuidParam(), validateRequest, getDomain);

// GET /domains/:id/specializations
router.get("/:id/specializations", uuidParam(), validateRequest, getDomainSpecializations);

// Note: GET /specializations/:id is mounted separately on the v1 router
// using domainRoutes for /specializations prefix.

module.exports = router;
