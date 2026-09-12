const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const { CompanyLocation, CompanyProfile } = require("../models");

async function resolveUserCompany(req) {
  if (req.company) return req.company;
  const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });
  if (!company) throw ApiError.badRequest("Profil entreprise introuvable pour ce compte");
  return company;
}

// GET /company/locations — list company locations
const listLocations = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);
  const locations = await CompanyLocation.findAll({
    where: { companyId: company.id },
    order: [["isHeadquarters", "DESC"], ["city", "ASC"]],
  });
  return sendSuccess(res, { message: "Localisations", data: locations });
});

// POST /company/locations — add a new location
const addLocation = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);
  const { city, region, country, address, isHeadquarters } = req.body;

  if (!city || !region) {
    throw ApiError.badRequest("city et region sont obligatoires");
  }

  // If setting this as headquarters, unmark any previous headquarters
  if (isHeadquarters) {
    await CompanyLocation.update(
      { isHeadquarters: false },
      { where: { companyId: company.id } }
    );
  }

  const location = await CompanyLocation.create({
    companyId: company.id,
    city: city.trim(),
    region: region.trim(),
    country: country ? country.trim() : "Sénégal",
    address: address ? address.trim() : null,
    isHeadquarters: !!isHeadquarters,
  });

  return sendSuccess(res, { statusCode: 201, message: "Localisation ajoutée", data: location });
});

// PUT /company/locations/:id — update a location
const updateLocation = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);
  const location = await CompanyLocation.findOne({
    where: { id: req.params.id, companyId: company.id },
  });

  if (!location) throw ApiError.notFound("Localisation introuvable");

  const { city, region, country, address, isHeadquarters } = req.body;

  if (isHeadquarters && !location.isHeadquarters) {
    await CompanyLocation.update(
      { isHeadquarters: false },
      { where: { companyId: company.id } }
    );
  }

  if (city !== undefined) location.city = city.trim();
  if (region !== undefined) location.region = region.trim();
  if (country !== undefined) location.country = country.trim();
  if (address !== undefined) location.address = address ? address.trim() : null;
  if (isHeadquarters !== undefined) location.isHeadquarters = !!isHeadquarters;

  await location.save();
  return sendSuccess(res, { message: "Localisation mise à jour", data: location });
});

// DELETE /company/locations/:id — delete a location
const deleteLocation = asyncHandler(async (req, res) => {
  const company = await resolveUserCompany(req);
  const location = await CompanyLocation.findOne({
    where: { id: req.params.id, companyId: company.id },
  });

  if (!location) throw ApiError.notFound("Localisation introuvable");

  await location.destroy();
  return sendSuccess(res, { message: "Localisation supprimée" });
});

module.exports = {
  listLocations,
  addLocation,
  updateLocation,
  deleteLocation,
};
