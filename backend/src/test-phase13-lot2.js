const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const app = require("./app");
const { signToken } = require("./utils/jwt");
const { sequelize, User, StudentProfile, CompanyProfile, Internship } = require("./models");

const suffix = Date.now();
const passwordHash = bcrypt.hashSync("Phase13Lot2!", 10);

async function request(baseUrl, path, token) {
  const response = await fetch(`${baseUrl}${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  return { status: response.status, body: await response.json() };
}

async function run() {
  const server = app.listen(0);
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;
  let admin;
  let student;
  let company;
  let companyProfile;
  let internship;

  try {
    [admin, student, company] = await Promise.all([
      User.create({ email: `phase13-lot2-admin-${suffix}@test.local`, passwordHash, role: "ADMIN" }),
      User.create({ email: `phase13-lot2-student-${suffix}@test.local`, passwordHash, role: "STUDENT" }),
      User.create({ email: `phase13-lot2-company-${suffix}@test.local`, passwordHash, role: "COMPANY" }),
    ]);
    const studentProfile = await StudentProfile.create({ userId: student.id, firstName: "Moussa", lastName: "Directory", program: "Finance" });
    companyProfile = await CompanyProfile.create({ userId: company.id, name: "Directory Company", slug: `directory-company-${suffix}`, verificationStatus: "VERIFIED" });
    internship = await Internship.create({
      companyId: companyProfile.id,
      title: "Stage Directory",
      description: "Offre temporaire",
      region: "Dakar",
      domain: "Finance & Comptabilité",
      type: "STAGE_PROFESSIONNEL",
      duration: "3 mois",
      status: "PUBLISHED",
    });
    await studentProfile.update({ phone: "+221000000000", dateOfBirth: "2000-01-01", cvUrl: "/uploads/cvs/private.pdf" });

    const token = signToken({ userId: admin.id, role: admin.role });
    let result = await request(baseUrl, `/admin/students?search=Moussa&limit=5`, token);
    assert.equal(result.status, 200, "ADMIN peut rechercher les étudiants");
    assert.equal(result.body.data[0].firstName, "Moussa");

    result = await request(baseUrl, `/admin/students/${studentProfile.id}`, token);
    assert.equal(result.status, 200, "ADMIN peut consulter un étudiant");
    assert.equal(result.body.data.phone, undefined, "téléphone étudiant non exposé");
    assert.equal(result.body.data.dateOfBirth, undefined, "date de naissance non exposée");
    assert.equal(result.body.data.cvUrl, undefined, "CV étudiant non exposé");

    result = await request(baseUrl, "/admin/companies?verificationStatus=VERIFIED", token);
    assert.equal(result.status, 200, "ADMIN peut filtrer les entreprises vérifiées");
    assert.ok(result.body.data.some((item) => item.id === companyProfile.id));

    result = await request(baseUrl, `/admin/companies/${companyProfile.id}`, token);
    assert.equal(result.status, 200, "ADMIN peut consulter une entreprise");
    assert.equal(result.body.data.verificationStatus, "VERIFIED");
    assert.equal(result.body.data.internships[0].id, internship.id);

    result = await request(baseUrl, "/admin/students", signToken({ userId: student.id, role: student.role }));
    assert.equal(result.status, 403, "un étudiant ne peut pas consulter le répertoire ADMIN");

    console.log("✅ Phase 13 Lot 2: 10 assertions réussies");
  } finally {
    if (internship) await internship.destroy();
    if (companyProfile) await companyProfile.destroy();
    if (student) await StudentProfile.destroy({ where: { userId: student.id } });
    await User.destroy({ where: { id: [admin?.id, student?.id, company?.id].filter(Boolean) } });
    await new Promise((resolve) => server.close(resolve));
    await sequelize.close();
  }
}

run().catch((error) => {
  console.error("❌ Phase 13 Lot 2 échoué:", error.message);
  process.exitCode = 1;
});