const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const app = require("./app");
const { signToken } = require("./utils/jwt");
const { sequelize, User, StudentProfile, CompanyProfile } = require("./models");

const suffix = Date.now();
const password = "Phase13Test!";
const passwordHash = bcrypt.hashSync(password, 10);

async function request(baseUrl, path, { token, method = "GET", body } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, body: await response.json() };
}

async function run() {
  const server = app.listen(0);
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;
  let admin;
  let student;
  let company;

  try {
    [admin, student, company] = await Promise.all([
      User.create({ email: `phase13-admin-${suffix}@test.local`, passwordHash, role: "ADMIN" }),
      User.create({ email: `phase13-student-${suffix}@test.local`, passwordHash, role: "STUDENT" }),
      User.create({ email: `phase13-company-${suffix}@test.local`, passwordHash, role: "COMPANY" }),
    ]);
    await StudentProfile.create({ userId: student.id, firstName: "Awa", lastName: "AdminTest", program: "Informatique" });
    await CompanyProfile.create({ userId: company.id, name: "Phase 13 Company", slug: `phase-13-${suffix}` });

    const tokens = {
      admin: signToken({ userId: admin.id, role: admin.role }),
      student: signToken({ userId: student.id, role: student.role }),
      company: signToken({ userId: company.id, role: company.role }),
    };

    let result = await request(baseUrl, "/admin/users");
    assert.equal(result.status, 401, "un utilisateur non connecté est refusé");

    result = await request(baseUrl, "/admin/users?role=&search=&isActive=&page=&limit=20", { token: tokens.admin });
    assert.equal(result.status, 200, "les filtres ADMIN vides sont ignorés");

    result = await request(baseUrl, "/admin/users?role=STUDENT&limit=1&page=1", { token: tokens.admin });
    assert.equal(result.status, 200, "le filtre STUDENT et la pagination fonctionnent");

    result = await request(baseUrl, "/admin/users?role=COMPANY&limit=1&page=1", { token: tokens.admin });
    assert.equal(result.status, 200, "le filtre COMPANY fonctionne");

    result = await request(baseUrl, "/admin/users?role=ADMIN&limit=1&page=1", { token: tokens.admin });
    assert.equal(result.status, 200, "le filtre ADMIN fonctionne");

    result = await request(baseUrl, "/admin/users", { token: tokens.student });
    assert.equal(result.status, 403, "un étudiant ne peut pas accéder aux utilisateurs ADMIN");

    result = await request(baseUrl, "/admin/users", { token: tokens.company });
    assert.equal(result.status, 403, "une entreprise ne peut pas accéder aux utilisateurs ADMIN");

    result = await request(baseUrl, "/admin/users?role=STUDENT&search=Awa&limit=10", { token: tokens.admin });
    assert.equal(result.status, 200, "un ADMIN peut rechercher et filtrer les utilisateurs");
    assert.ok(result.body.pagination && result.body.pagination.total >= 1);
    assert.ok(result.body.data.some((item) => item.id === student.id));
    assert.ok(!JSON.stringify(result.body).includes("passwordHash"), "passwordHash absent de la liste");

    result = await request(baseUrl, `/admin/users/${student.id}`, { token: tokens.admin });
    assert.equal(result.status, 200, "un ADMIN peut consulter un utilisateur");
    assert.equal(result.body.data.studentProfile.firstName, "Awa");
    assert.equal(result.body.data.passwordHash, undefined, "passwordHash absent du détail");

    result = await request(baseUrl, `/admin/users/${admin.id}/status`, { token: tokens.admin, method: "PATCH", body: { isActive: false } });
    assert.equal(result.status, 400, "un ADMIN ne peut pas désactiver son propre compte");

    result = await request(baseUrl, `/admin/users/${student.id}/status`, { token: tokens.admin, method: "PATCH", body: { isActive: false } });
    assert.equal(result.status, 200, "un ADMIN peut désactiver un autre compte");

    result = await request(baseUrl, "/auth/login", { method: "POST", body: { email: student.email, password } });
    assert.equal(result.status, 401, "un compte désactivé ne peut plus se connecter");

    result = await request(baseUrl, `/admin/users/${student.id}/status`, { token: tokens.admin, method: "PATCH", body: { isActive: true } });
    assert.equal(result.status, 200, "un ADMIN peut réactiver un autre compte");

    result = await request(baseUrl, "/auth/login", { method: "POST", body: { email: student.email, password } });
    assert.equal(result.status, 200, "un compte réactivé peut se connecter");

    console.log("✅ Phase 13 Lot 1: 16 assertions réussies");
  } finally {
    if (student) await StudentProfile.destroy({ where: { userId: student.id } });
    if (company) await CompanyProfile.destroy({ where: { userId: company.id } });
    await User.destroy({ where: { id: [admin?.id, student?.id, company?.id].filter(Boolean) } });
    await new Promise((resolve) => server.close(resolve));
    await sequelize.close();
  }
}

run().catch((error) => {
  console.error("❌ Phase 13 Lot 1 échoué:", error.message);
  process.exitCode = 1;
});