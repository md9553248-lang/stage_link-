const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const app = require("./app");
const { signToken } = require("./utils/jwt");
const { sequelize, User, CompanyProfile, Internship } = require("./models");

const suffix = Date.now();
const passwordHash = bcrypt.hashSync("Phase13Lot4!", 10);

async function request(baseUrl, path, { token, method = "GET", body } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, body: await response.json() };
}

async function run() {
  const server = app.listen(0);
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;
  let admin;
  let company;
  let profile;
  let internship;

  try {
    [admin, company] = await Promise.all([
      User.create({ email: `phase13-lot4-admin-${suffix}@test.local`, passwordHash, role: "ADMIN" }),
      User.create({ email: `phase13-lot4-company-${suffix}@test.local`, passwordHash, role: "COMPANY" }),
    ]);
    profile = await CompanyProfile.create({ userId: company.id, name: "Offers Admin Company", slug: `offers-admin-${suffix}` });
    internship = await Internship.create({ companyId: profile.id, title: "Offre à modérer", description: "Offre temporaire", region: "Dakar", domain: "Informatique", type: "STAGE_PROFESSIONNEL", duration: "3 mois", status: "PUBLISHED" });
    const adminToken = signToken({ userId: admin.id, role: admin.role });
    const companyToken = signToken({ userId: company.id, role: company.role });

    let result = await request(baseUrl, "/admin/internships?status=PUBLISHED&search=modérer", { token: adminToken });
    assert.equal(result.status, 200, "ADMIN peut rechercher et filtrer les offres");
    assert.ok(result.body.data.some((item) => item.id === internship.id));

    result = await request(baseUrl, `/admin/internships/${internship.id}`, { token: adminToken });
    assert.equal(result.status, 200, "ADMIN peut consulter une offre");
    assert.equal(result.body.data.company.id, profile.id);

    result = await request(baseUrl, `/admin/internships/${internship.id}/status`, { token: adminToken, method: "PATCH", body: { status: "CLOSED" } });
    assert.equal(result.status, 200, "ADMIN peut désactiver une offre par son statut");
    assert.equal(result.body.data.status, "CLOSED");

    result = await request(baseUrl, `/admin/internships/${internship.id}/status`, { token: adminToken, method: "PATCH", body: { status: "PUBLISHED" } });
    assert.equal(result.status, 200, "ADMIN peut réactiver une offre");
    assert.equal(result.body.data.status, "PUBLISHED");

    result = await request(baseUrl, `/admin/internships/${internship.id}/status`, { token: companyToken, method: "PATCH", body: { status: "CLOSED" } });
    assert.equal(result.status, 403, "une entreprise ne peut pas utiliser la route ADMIN");

    console.log("✅ Phase 13 Lot 4: 9 assertions réussies");
  } finally {
    if (internship) await internship.destroy();
    if (profile) await profile.destroy();
    await User.destroy({ where: { id: [admin?.id, company?.id].filter(Boolean) } });
    await new Promise((resolve) => server.close(resolve));
    await sequelize.close();
  }
}

run().catch((error) => {
  console.error("❌ Phase 13 Lot 4 échoué:", error.message);
  process.exitCode = 1;
});