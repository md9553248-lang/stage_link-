const { body, param, query } = require("express-validator");
const { ROLES } = require("../constants");
const { VERIFICATION_STATUSES } = require("../constants");
const { INTERNSHIP_STATUSES } = require("../constants");

const adminUserListValidator = [
  query("page").optional({ values: "falsy" }).isInt({ min: 1 }).withMessage("page doit être un entier positif"),
  query("limit").optional({ values: "falsy" }).isInt({ min: 1, max: 50 }).withMessage("limit doit être compris entre 1 et 50"),
  query("role").optional({ values: "falsy" }).isIn(Object.values(ROLES)).withMessage("rôle utilisateur invalide"),
  query("isActive").optional({ values: "falsy" }).isBoolean().withMessage("isActive doit être booléen"),
  query("search").optional({ values: "falsy" }).isString().trim().isLength({ max: 120 }).withMessage("recherche invalide"),
];

const adminUserIdValidator = [param("id").isUUID().withMessage("id utilisateur invalide")];

const adminUserStatusValidator = [
  ...adminUserIdValidator,
  body("isActive").isBoolean().withMessage("isActive doit être booléen"),
];

const adminDirectoryListValidator = [
  query("page").optional({ values: "falsy" }).isInt({ min: 1 }).withMessage("page doit être un entier positif"),
  query("limit").optional({ values: "falsy" }).isInt({ min: 1, max: 50 }).withMessage("limit doit être compris entre 1 et 50"),
  query("search").optional({ values: "falsy" }).isString().trim().isLength({ max: 120 }).withMessage("recherche invalide"),
];

const adminCompanyListValidator = [
  ...adminDirectoryListValidator,
  query("verificationStatus").optional({ values: "falsy" }).isIn(Object.values(VERIFICATION_STATUSES)).withMessage("statut de vérification invalide"),
];

const adminVerificationListValidator = [
  query("page").optional({ values: "falsy" }).isInt({ min: 1 }).withMessage("page doit être un entier positif"),
  query("limit").optional({ values: "falsy" }).isInt({ min: 1, max: 50 }).withMessage("limit doit être compris entre 1 et 50"),
  query("status").optional({ values: "falsy" }).isIn(Object.values(VERIFICATION_STATUSES)).withMessage("statut de vérification invalide"),
];

const adminVerificationReviewValidator = [
  ...adminUserIdValidator,
  body("status").isIn(["VERIFIED", "REJECTED"]).withMessage("statut de revue invalide"),
  body("rejectionReason").optional({ nullable: true }).isString().trim().isLength({ max: 2000 }).withMessage("motif de refus invalide"),
];

const adminInternshipListValidator = [
  query("page").optional({ values: "falsy" }).isInt({ min: 1 }).withMessage("page doit être un entier positif"),
  query("limit").optional({ values: "falsy" }).isInt({ min: 1, max: 50 }).withMessage("limit doit être compris entre 1 et 50"),
  query("search").optional({ values: "falsy" }).isString().trim().isLength({ max: 120 }).withMessage("recherche invalide"),
  query("status").optional({ values: "falsy" }).isIn(Object.values(INTERNSHIP_STATUSES)).withMessage("statut d'offre invalide"),
  query("companyId").optional({ values: "falsy" }).isUUID().withMessage("companyId invalide"),
];

const adminInternshipStatusValidator = [
  ...adminUserIdValidator,
  body("status").isIn(Object.values(INTERNSHIP_STATUSES)).withMessage("statut d'offre invalide"),
];

module.exports = { adminUserListValidator, adminUserIdValidator, adminUserStatusValidator, adminDirectoryListValidator, adminCompanyListValidator, adminVerificationListValidator, adminVerificationReviewValidator, adminInternshipListValidator, adminInternshipStatusValidator };