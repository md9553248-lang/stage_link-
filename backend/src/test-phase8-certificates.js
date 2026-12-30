const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const app = require("./app");
const { signToken } = require("./utils/jwt");
const {
  sequelize,
  User,
  CompanyProfile,
  CompanyMember,
  Internship,
  StudentProfile,
  Application,
  InternshipCertificate,
} = require("./models");

const suffix = Date.now();
const passwordHash = bcrypt.hashSync("Phase8Test!", 10);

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
  const users = [];
  const companies = [];
  const internships = [];
  const profiles = [];
  const applications = [];
  const certificates = [];

  try {
    const [owner, otherOwner, member, unverifiedOwner, studentUser, otherStudentUser] = await Promise.all([
      User.create({ email: `phase8-owner-${suffix}@test.local`, passwordHash, role: "COMPANY" }),
      User.create({ email: `phase8-other-${suffix}@test.local`, passwordHash, role: "COMPANY" }),
      User.create({ email: `phase8-member-${suffix}@test.local`, passwordHash, role: "COMPANY" }),
      User.create({ email: `phase8-unverified-${suffix}@test.local`, passwordHash, role: "COMPANY" }),
      User.create({ email: `phase8-student-${suffix}@test.local`, passwordHash, role: "STUDENT" }),
      User.create({ email: `phase8-other-student-${suffix}@test.local`, passwordHash, role: "STUDENT" }),
    ]);
    users.push(owner, otherOwner, member, unverifiedOwner, studentUser, otherStudentUser);

    const [company, otherCompany, unverifiedCompany] = await Promise.all([
      CompanyProfile.create({
        userId: owner.id,
        name: "Phase 8 Company",
        slug: `phase-8-${suffix}`,
        verificationStatus: "VERIFIED",
      }),
      CompanyProfile.create({
        userId: otherOwner.id,
        name: "Other Phase 8 Company",
        slug: `other-phase-8-${suffix}`,
        verificationStatus: "VERIFIED",
      }),
      CompanyProfile.create({
        userId: unverifiedOwner.id,
        name: "Unverified Phase 8 Company",
        slug: `unverified-phase-8-${suffix}`,
        verificationStatus: "UNVERIFIED",
      }),
    ]);
    companies.push(company, otherCompany, unverifiedCompany);
    await CompanyMember.create({ companyId: company.id, userId: member.id, role: "MEMBER", isActive: true });

    const [internship, unverifiedInternship] = await Promise.all([
      Internship.create({
        companyId: company.id,
        title: "Développeuse React",
        description: "Stage de test",
        region: "Dakar",
        domain: "Informatique",
        type: "STAGE_PROFESSIONNEL",
        duration: "3 mois",
        status: "PUBLISHED",
      }),
      Internship.create({
        companyId: unverifiedCompany.id,
        title: "Stage design",
        description: "Stage de test",
        region: "Dakar",
        domain: "Design",
        type: "STAGE_ACADEMIQUE",
        duration: "2 mois",
        status: "PUBLISHED",
      }),
    ]);
    internships.push(internship, unverifiedInternship);

    const [student, otherStudent] = await Promise.all([
      StudentProfile.create({ userId: studentUser.id, firstName: "Awa", lastName: "Diop" }),
      StudentProfile.create({ userId: otherStudentUser.id, firstName: "Moussa", lastName: "Fall" }),
    ]);
    profiles.push(student, otherStudent);

    const [acceptedApplication, pendingApplication, unverifiedApplication] = await Promise.all([
      Application.create({
        studentId: student.id,
        companyId: company.id,
        internshipId: internship.id,
        type: "JOB_OFFER",
        status: "ACCEPTED",
      }),
      Application.create({
        studentId: otherStudent.id,
        companyId: company.id,
        internshipId: internship.id,
        type: "JOB_OFFER",
        status: "PENDING",
      }),
      Application.create({
        studentId: otherStudent.id,
        companyId: unverifiedCompany.id,
        internshipId: unverifiedInternship.id,
        type: "JOB_OFFER",
        status: "ACCEPTED",
      }),
    ]);
    applications.push(acceptedApplication, pendingApplication, unverifiedApplication);

    const tokens = {
      owner: signToken({ userId: owner.id, role: owner.role }),
      other: signToken({ userId: otherOwner.id, role: otherOwner.role }),
      member: signToken({ userId: member.id, role: member.role }),
      unverified: signToken({ userId: unverifiedOwner.id, role: unverifiedOwner.role }),
      student: signToken({ userId: studentUser.id, role: studentUser.role }),
      otherStudent: signToken({ userId: otherStudentUser.id, role: otherStudentUser.role }),
    };
    const dates = { startDate: "2025-01-10", endDate: "2025-04-10" };

    let result = await request(baseUrl, `/certificates/applications/${unverifiedApplication.id}`, {
      token: tokens.unverified,
      method: "POST",
      body: dates,
    });
    assert.equal(result.status, 403, "une entreprise non vérifiée ne peut pas délivrer");

    result = await request(baseUrl, `/certificates/applications/${pendingApplication.id}`, {
      token: tokens.owner,
      method: "POST",
      body: dates,
    });
    assert.equal(result.status, 400, "une candidature non acceptée ne peut pas recevoir d'attestation");

    result = await request(baseUrl, `/certificates/applications/${acceptedApplication.id}`, {
      token: tokens.owner,
      method: "POST",
      body: { startDate: "2025-02-30", endDate: "2025-04-10" },
    });
    assert.equal(result.status, 400, "les dates du stage doivent être réelles");

    result = await request(baseUrl, `/certificates/applications/${acceptedApplication.id}`, {
      token: tokens.member,
      method: "POST",
      body: dates,
    });
    assert.equal(result.status, 403, "un membre en lecture seule ne peut pas délivrer");

    result = await request(baseUrl, `/certificates/applications/${acceptedApplication.id}`, {
      token: tokens.other,
    });
    assert.equal(result.status, 403, "une autre entreprise ne peut pas consulter les attestations");

    result = await request(baseUrl, `/certificates/applications/${acceptedApplication.id}`, {
      token: tokens.owner,
      method: "POST",
      body: dates,
    });
    assert.equal(result.status, 201, "l'entreprise vérifiée peut délivrer pour une candidature acceptée");
    const originalCertificate = result.body.data;
    certificates.push(originalCertificate.id);
    assert.equal(originalCertificate.studentName, "Awa Diop");
    assert.equal(originalCertificate.companyName, "Phase 8 Company");
    assert.equal(originalCertificate.positionTitle, "Développeuse React");

    result = await request(baseUrl, `/certificates/applications/${acceptedApplication.id}`, {
      token: tokens.member,
    });
    assert.equal(result.status, 200, "un membre peut consulter les attestations de son entreprise");

    result = await request(baseUrl, `/certificates/applications/${acceptedApplication.id}`, {
      token: tokens.owner,
      method: "POST",
      body: dates,
    });
    assert.equal(result.status, 409, "une candidature ne peut avoir qu'une attestation active");

    result = await request(baseUrl, `/certificates/verify/${originalCertificate.publicId}`);
    assert.equal(result.status, 200, "la vérification publique ne demande pas de connexion");
    assert.equal(result.body.data.status, "VALID");
    assert.deepEqual(Object.keys(result.body.data).sort(), [
      "companyName",
      "endDate",
      "positionTitle",
      "publicId",
      "startDate",
      "status",
      "studentName",
    ]);

    result = await request(baseUrl, `/certificates/applications/${acceptedApplication.id}`, {
      token: tokens.otherStudent,
    });
    assert.equal(result.status, 403, "un autre étudiant ne peut pas consulter les attestations");

    result = await request(baseUrl, `/certificates/${originalCertificate.id}/pdf`, { token: tokens.other });
    assert.equal(result.status, 403, "une autre entreprise ne peut pas télécharger le PDF");

    const pdfResponse = await fetch(`${baseUrl}/certificates/${originalCertificate.id}/pdf`, {
      headers: { Authorization: `Bearer ${tokens.student}` },
    });
    assert.equal(pdfResponse.status, 200, "l'étudiant concerné peut télécharger le PDF");
    assert.match(pdfResponse.headers.get("content-type"), /application\/pdf/);
    assert.match(Buffer.from(await pdfResponse.arrayBuffer()).toString("ascii", 0, 5), /^%PDF-/);

    const memberPdfResponse = await fetch(`${baseUrl}/certificates/${originalCertificate.id}/pdf`, {
      headers: { Authorization: `Bearer ${tokens.member}` },
    });
    assert.equal(memberPdfResponse.status, 200, "un membre peut télécharger le PDF sans pouvoir le modifier");

    result = await request(baseUrl, `/certificates/${originalCertificate.id}/revoke`, {
      token: tokens.member,
      method: "PATCH",
      body: { reason: "Révocation non autorisée" },
    });
    assert.equal(result.status, 403, "un membre en lecture seule ne peut pas révoquer");

    result = await request(baseUrl, `/certificates/${originalCertificate.id}/revoke`, {
      token: tokens.other,
      method: "PATCH",
      body: { reason: "Révocation par une autre entreprise" },
    });
    assert.equal(result.status, 404, "une autre entreprise ne peut pas révoquer cette attestation");

    result = await request(baseUrl, `/certificates/${originalCertificate.id}/revoke`, {
      token: tokens.owner,
      method: "PATCH",
      body: { reason: "Dates incorrectes sur le document" },
    });
    assert.equal(result.status, 200, "l'entreprise autorisée peut révoquer avec un motif");

    result = await request(baseUrl, `/certificates/${originalCertificate.id}/revoke`, {
      token: tokens.owner,
      method: "PATCH",
      body: { reason: "Tentative de modifier le motif" },
    });
    assert.equal(result.status, 400, "une attestation révoquée ne peut pas être modifiée à nouveau");

    const persistedCertificate = await InternshipCertificate.findByPk(originalCertificate.id);
    assert.equal(persistedCertificate.revocationReason, "Dates incorrectes sur le document");

    result = await request(baseUrl, `/certificates/verify/${originalCertificate.publicId}`);
    assert.equal(result.status, 200);
    assert.equal(result.body.data.status, "REVOKED");
    assert.equal(result.body.data.revocationReason, undefined, "le motif de révocation reste privé");

    result = await request(baseUrl, `/certificates/applications/${acceptedApplication.id}`, {
      token: tokens.owner,
    });
    assert.equal(result.status, 200);
    assert.equal(result.body.data[0].revocationReason, "Dates incorrectes sur le document");

    result = await request(baseUrl, `/certificates/applications/${acceptedApplication.id}`, {
      token: tokens.student,
    });
    assert.equal(result.status, 200);
    assert.equal(result.body.data[0].revocationReason, undefined, "le motif n'est pas communiqué à l'étudiant");

    result = await request(baseUrl, `/certificates/applications/${acceptedApplication.id}`, {
      token: tokens.owner,
      method: "POST",
      body: dates,
    });
    assert.equal(result.status, 201, "une nouvelle attestation peut remplacer une attestation révoquée");
    certificates.push(result.body.data.id);
    assert.notEqual(result.body.data.publicId, originalCertificate.publicId);

    await Application.destroy({ where: { id: acceptedApplication.id } });
    result = await request(baseUrl, `/certificates/verify/${result.body.data.publicId}`);
    assert.equal(result.status, 200, "l'instantané reste vérifiable après suppression de la candidature");
    assert.equal(result.body.data.status, "VALID");

    console.log("✅ Phase 8 attestations: tests réussis");
  } finally {
    try {
      if (certificates.length) await InternshipCertificate.destroy({ where: { id: certificates } });
      if (applications.length) await Application.destroy({ where: { id: applications.map((application) => application.id) } });
      if (profiles.length) await StudentProfile.destroy({ where: { id: profiles.map((profile) => profile.id) } });
      if (internships.length) await Internship.destroy({ where: { id: internships.map((internship) => internship.id) } });
      if (companies.length) {
        await CompanyMember.destroy({ where: { companyId: companies.map((company) => company.id) } });
        await CompanyProfile.destroy({ where: { id: companies.map((company) => company.id) } });
      }
      if (users.length) await User.destroy({ where: { id: users.map((user) => user.id) } });
    } finally {
      await new Promise((resolve) => server.close(resolve));
      await sequelize.close();
    }
  }
}

run().catch((error) => {
  console.error("❌ Phase 8 attestations échouée:", error);
  process.exitCode = 1;
});
