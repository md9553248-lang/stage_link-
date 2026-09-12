const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const app = require("./app");
const { signToken } = require("./utils/jwt");
const { sequelize, User, StudentProfile, CompanyProfile, CompanyMember, Internship } = require("./models");

const PASSWORD_HASH = bcrypt.hashSync("Phase12Test!", 10);
const suffix = Date.now();
const accounts = {
  student: { email: `phase12-student-${suffix}@test.local`, role: "STUDENT" },
  company: { email: `phase12-company-${suffix}@test.local`, role: "COMPANY" },
  admin: { email: `phase12-admin-${suffix}@test.local`, role: "ADMIN" },
};

async function request(baseUrl, path, token) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return { status: response.status, body: await response.json() };
}

async function run() {
  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api/v1`;
  let student;
  let company;
  let admin;
  let internship;

  try {
    [student, company, admin] = await Promise.all(
      Object.values(accounts).map((account) => User.create({ ...account, passwordHash: PASSWORD_HASH }))
    );
    const studentProfile = await StudentProfile.create({ userId: student.id, firstName: "Phase", lastName: "Student" });
    const companyProfile = await CompanyProfile.create({ userId: company.id, name: "Phase 12 Test Company", slug: `phase-12-${suffix}` });
    internship = await Internship.create({
      companyId: companyProfile.id,
      title: "Stage Phase 12",
      description: "Offre temporaire pour test HTTP",
      region: "Dakar",
      domain: "Informatique & Numérique",
      type: "STAGE_PROFESSIONNEL",
      duration: "3 mois",
      status: "PUBLISHED",
    });

    const tokens = {
      student: signToken({ userId: student.id, role: student.role }),
      company: signToken({ userId: company.id, role: company.role }),
      admin: signToken({ userId: admin.id, role: admin.role }),
    };

    let result = await request(baseUrl, "/dashboard/candidate");
    assert.equal(result.status, 401, "un utilisateur non connecté est refusé");

    result = await request(baseUrl, "/dashboard/candidate?period=7d", tokens.student);
    assert.equal(result.status, 200, "un candidat accède à son dashboard");
    assert.equal(result.body.data.period, "7d");
    assert.ok(result.body.data.stats && Array.isArray(result.body.data.applicationTrend));

    result = await request(baseUrl, "/dashboard/candidate?period=invalid", tokens.student);
    assert.equal(result.status, 400, "une période invalide est rejetée");

    result = await request(baseUrl, "/dashboard/company", tokens.student);
    assert.equal(result.status, 403, "un candidat ne peut pas accéder au dashboard entreprise");

    result = await request(baseUrl, "/dashboard/company?period=30d", tokens.company);
    assert.equal(result.status, 200, "une entreprise accède à son dashboard");
    assert.ok(result.body.data.stats);
    assert.ok(Array.isArray(result.body.data.recentActivity));
    assert.ok(Array.isArray(result.body.data.offerPerformance));
    assert.ok(Array.isArray(result.body.data.recommendedCandidates));
    assert.ok(result.body.data.recommendedCandidates.length <= 5);

    result = await request(baseUrl, `/internships/${internship.id}/candidates/matching?limit=5`, tokens.company);
    assert.equal(result.status, 200, "le propriétaire accède au matching existant");
    assert.ok(Array.isArray(result.body.data) && result.body.data.length <= 5);

    result = await request(baseUrl, "/dashboard/admin", tokens.company);
    assert.equal(result.status, 403, "une entreprise ne peut pas accéder au dashboard admin");

    result = await request(baseUrl, "/dashboard/admin?period=12m", tokens.admin);
    assert.equal(result.status, 200, "un administrateur accède à son dashboard");
    assert.ok(result.body.data.stats && typeof result.body.data.stats.users === "number");

    console.log("✅ Phase 12 HTTP/API: 14 assertions réussies");
  } finally {
    if (company) {
      const profile = await CompanyProfile.findOne({ where: { userId: company.id } });
      if (profile) {
        if (internship) await internship.destroy();
        await CompanyMember.destroy({ where: { companyId: profile.id } });
        await profile.destroy();
      }
    }
    if (student) await StudentProfile.destroy({ where: { userId: student.id } });
    await User.destroy({ where: { id: [student?.id, company?.id, admin?.id].filter(Boolean) } });
    await new Promise((resolve) => server.close(resolve));
    await sequelize.close();
  }
}

run().catch((error) => {
  console.error("❌ Phase 12 HTTP/API échouée:", error.message);
  process.exitCode = 1;
});