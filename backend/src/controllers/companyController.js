const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const { CompanyProfile, CompanyLocation, Domain, CompanyDomain, Internship, CompanyMember } = require("../models");
const { ROLES, INTERNSHIP_STATUSES } = require("../utils/constants");
const COMPANY_PUBLIC_ATTRIBUTES = require("../utils/companyPublicAttributes");
const { deleteUploadedFile } = require("../utils/uploadFiles");

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const EDITABLE_FIELDS = [
  "name", "slogan", "phone", "email", "sector", "location", "address",
  "description", "website", "size", "foundedYear",
  "linkedinUrl", "twitterUrl", "facebookUrl",
];

// Helper to resolve company for authenticated user
async function resolveUserCompany(req) {
  if (req.company) return req.company;
  const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });
  if (!company) throw ApiError.badRequest("Profil entreprise introuvable pour ce compte");
  return company;
}

// GET /companies/:idOrSlug — public profile
const listCompanies = asyncHandler(async (_req, res) => {
  const companies = await CompanyProfile.findAll({
    attributes: ["id", "userId", "name", "slug", "sector", "location", "logoUrl", "description"],
    order: [["name", "ASC"]],
  });
  // Les comptes qui ont rejoint une équipe ne sont pas des entreprises à part.
  const members = await CompanyMember.findAll({ where: { isActive: true }, attributes: ["userId", "companyId"] });
  const offers = await Internship.findAll({
    where: { status: INTERNSHIP_STATUSES.PUBLISHED },
    attributes: ["companyId"],
  });
  const data = companies
    .filter((c) => !members.some((m) => m.userId === c.userId && m.companyId !== c.id))
    .map((c) => {
      const { userId, ...plain } = c.toJSON();
      return { ...plain, activeOffersCount: offers.filter((o) => o.companyId === c.id).length };
    });
  return sendSuccess(res, { message: "Entreprises", data });
});

const getCompany = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  const where = isUuid ? { id } : { slug: id };

  const company = await CompanyProfile.findOne({
    where,
    attributes: COMPANY_PUBLIC_ATTRIBUTES,
    include: [
      { model: CompanyLocation, as: "locations", attributes: ["id", "city", "region", "country", "isHeadquarters"] },
      { model: Domain, as: "domains", attributes: ["id", "name", "slug", "icon"], through: { attributes: [] } },
    ],
  });

  if (!company) throw ApiError.notFound("Entreprise introuvable");

  const plain = company.toJSON();

  // Active internships count
  const activeOffersCount = await Internship.count({
    where: { companyId: company.id, status: INTERNSHIP_STATUSES.PUBLISHED },
  });
  plain.activeOffersCount = activeOffersCount;

  return sendSuccess(res, { message: "Profil entreprise", data: plain });
});

// GET /company/profile — authenticated company's own profile
const getMyCompanyProfile = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);

  const full = await CompanyProfile.findByPk(company.id, {
    include: [
      { model: CompanyLocation, as: "locations" },
      { model: Domain, as: "domains", through: { attributes: [] } },
    ],
  });

  return sendSuccess(res, {
    message: "Mon profil entreprise",
    data: { ...full.toJSON(), companyRole: req.companyRole || null },
  });
});

// PATCH /company/profile — update profile
const updateCompany = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);

  EDITABLE_FIELDS.forEach((field) => {
    if (req.body[field] !== undefined) company[field] = req.body[field];
  });

  // Auto-generate slug if not set or if name changed
  if (!company.slug && company.name) {
    let baseSlug = slugify(company.name);
    let candidate = baseSlug;
    let counter = 1;
    while (await CompanyProfile.findOne({ where: { slug: candidate } })) {
      candidate = `${baseSlug}-${counter++}`;
    }
    company.slug = candidate;
  }

  await company.save();

  const full = await CompanyProfile.findByPk(company.id, {
    include: [
      { model: CompanyLocation, as: "locations" },
      { model: Domain, as: "domains", through: { attributes: [] } },
    ],
  });

  return sendSuccess(res, { message: "Profil entreprise mis à jour", data: full });
});

// POST /company/logo — upload new logo
const uploadLogo = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);
  if (!req.file) throw ApiError.badRequest("Aucun fichier image fourni");

  const previousUrl = company.logoUrl;
  company.logoUrl = `/uploads/logos/${req.file.filename}`;
  try {
    await company.save();
  } catch (error) {
    await deleteUploadedFile(company.logoUrl);
    throw error;
  }
  if (previousUrl?.startsWith("/uploads/logos/")) await deleteUploadedFile(previousUrl, "logos");

  return sendSuccess(res, { message: "Logo mis à jour", data: { logoUrl: company.logoUrl } });
});

// DELETE /company/logo — delete logo
const deleteLogo = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);

  const previousUrl = company.logoUrl;
  company.logoUrl = null;
  await company.save();
  if (previousUrl?.startsWith("/uploads/logos/")) await deleteUploadedFile(previousUrl, "logos");

  return sendSuccess(res, { message: "Logo supprimé" });
});

// PUT /company/domains — set company domain associations
const setCompanyDomains = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);
  const { domainIds } = req.body;

  if (!Array.isArray(domainIds)) {
    throw ApiError.badRequest("domainIds doit être un tableau d'identifiants");
  }

  // Clear existing and set new
  await CompanyDomain.destroy({ where: { companyId: company.id } });

  for (const domainId of domainIds) {
    const domainExists = await Domain.findByPk(domainId);
    if (domainExists) {
      await CompanyDomain.findOrCreate({
        where: { companyId: company.id, domainId },
        defaults: { companyId: company.id, domainId },
      });
    }
  }

  const updatedCompany = await CompanyProfile.findByPk(company.id, {
    include: [{ model: Domain, as: "domains", through: { attributes: [] } }],
  });

  return sendSuccess(res, { message: "Domaines mis à jour", data: updatedCompany.domains });
});

// DELETE /companies/:id — delete entire company (admin or direct owner)
const deleteCompany = asyncHandler(async (req, res) => {
  const profile = await CompanyProfile.findByPk(req.params.id);
  if (!profile) throw ApiError.notFound("Company profile not found");

  const isOwner = req.user.role === ROLES.COMPANY && profile.userId === req.user.id;
  const isAdmin = req.user.role === ROLES.ADMIN;
  if (!isOwner && !isAdmin) throw ApiError.forbidden("You can only delete your own company profile");

  await profile.destroy();
  return sendSuccess(res, { message: "Company profile deleted" });
});

module.exports = {
  listCompanies,
  getCompany,
  getMyCompanyProfile,
  updateCompany,
  uploadLogo,
  deleteLogo,
  setCompanyDomains,
  deleteCompany,
};
