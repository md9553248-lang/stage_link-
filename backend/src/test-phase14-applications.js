const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const app = require("./app");
const { signToken } = require("./utils/jwt");
const {
  sequelize, User, CompanyProfile, CompanyMember, Internship,
  StudentProfile, StudentSkill, Application, ApplicationNote, ApplicationStatusHistory, Notification,
} = require("./models");

const suffix = Date.now();
const passwordHash = bcrypt.hashSync("Phase14Test!", 10);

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

  try {
    const [owner, otherOwner, member, studentUser, secondStudentUser] = await Promise.all([
      User.create({ email: `phase14-owner-${suffix}@test.local`, passwordHash, role: "COMPANY" }),
      User.create({ email: `phase14-other-${suffix}@test.local`, passwordHash, role: "COMPANY" }),
      User.create({ email: `phase14-member-${suffix}@test.local`, passwordHash, role: "COMPANY" }),
      User.create({ email: `phase14-student-${suffix}@test.local`, passwordHash, role: "STUDENT" }),
      User.create({ email: `phase14-second-student-${suffix}@test.local`, passwordHash, role: "STUDENT" }),
    ]);
    users.push(owner, otherOwner, member, studentUser, secondStudentUser);

    const [company, otherCompany] = await Promise.all([
      CompanyProfile.create({
        userId: owner.id,
        name: "Phase 14 Company",
        slug: `phase-14-${suffix}`,
        rejectionReason: "Internal moderation note",
      }),
      CompanyProfile.create({ userId: otherOwner.id, name: "Other Phase 14 Company", slug: `other-phase-14-${suffix}` }),
    ]);
    companies.push(company, otherCompany);
    await CompanyMember.create({ companyId: company.id, userId: member.id, role: "MEMBER", isActive: true });

    const [firstInternship, secondInternship] = await Promise.all([
      Internship.create({
        companyId: company.id,
        title: "Stage développement",
        description: "Test de candidature",
        region: "Dakar",
        domain: "Informatique",
        type: "STAGE_PROFESSIONNEL",
        duration: "3 mois",
        status: "PUBLISHED",
      }),
      Internship.create({
        companyId: company.id,
        title: "Stage design",
        description: "Test de candidature",
        region: "Dakar",
        domain: "Design",
        type: "STAGE_ACADEMIQUE",
        duration: "2 mois",
        status: "PUBLISHED",
      }),
    ]);
    internships.push(firstInternship, secondInternship);

    const [firstProfile, secondProfile] = await Promise.all([
      StudentProfile.create({
        userId: studentUser.id,
        firstName: "Awa",
        lastName: "Diop",
        portfolioUrl: "https://portfolio.test/awa",
      }),
      StudentProfile.create({ userId: secondStudentUser.id, firstName: "Moussa", lastName: "Fall" }),
    ]);
    profiles.push(firstProfile, secondProfile);
    await StudentSkill.create({ studentId: firstProfile.id, name: "React Native" });

    const [firstApplication, secondApplication] = await Promise.all([
      Application.create({
        studentId: firstProfile.id,
        companyId: company.id,
        internshipId: firstInternship.id,
        type: "JOB_OFFER",
        status: "PENDING",
      }),
      Application.create({
        studentId: secondProfile.id,
        companyId: company.id,
        internshipId: secondInternship.id,
        type: "JOB_OFFER",
        status: "PENDING",
      }),
    ]);
    applications.push(firstApplication, secondApplication);

    const tokens = {
      owner: signToken({ userId: owner.id, role: owner.role }),
      other: signToken({ userId: otherOwner.id, role: otherOwner.role }),
      member: signToken({ userId: member.id, role: member.role }),
      student: signToken({ userId: studentUser.id, role: studentUser.role }),
      secondStudent: signToken({ userId: secondStudentUser.id, role: secondStudentUser.role }),
    };

    let result = await request(baseUrl, `/companies/${company.id}`);
    assert.equal(result.status, 200, "le profil public de l'entreprise est consultable");
    assert.equal(result.body.data.userId, undefined, "l'identifiant interne du compte entreprise reste privé");
    assert.equal(result.body.data.rejectionReason, undefined, "le motif de modération reste privé");

    result = await request(baseUrl, `/internships/${firstInternship.id}`);
    assert.equal(result.status, 200, "l'offre publiée est consultable publiquement");
    assert.equal(result.body.data.company.userId, undefined, "l'offre ne révèle pas l'identifiant interne entreprise");
    assert.equal(result.body.data.company.rejectionReason, undefined, "l'offre ne révèle pas le motif de modération");

    result = await request(baseUrl, `/students/${firstProfile.id}`);
    assert.equal(result.status, 200, "le profil étudiant public est consultable");
    assert.equal(result.body.data.userId, undefined, "le profil public ne révèle pas l'identifiant du compte");

    result = await request(baseUrl, `/applications?internshipId=${firstInternship.id}`, { token: tokens.owner });
    assert.equal(result.status, 200, "l'entreprise peut filtrer par offre");
    assert.deepEqual(result.body.data.map((item) => item.id), [firstApplication.id]);

    result = await request(baseUrl, "/applications?search=React%20Native", { token: tokens.owner });
    assert.equal(result.status, 200, "la recherche retrouve une compétence");
    assert.deepEqual(result.body.data.map((item) => item.id), [firstApplication.id]);

    result = await request(baseUrl, "/applications?search=Awa%20Diop", { token: tokens.owner });
    assert.equal(result.status, 200, "la recherche retrouve un nom complet");
    assert.deepEqual(result.body.data.map((item) => item.id), [firstApplication.id]);

    result = await request(baseUrl, `/applications/${firstApplication.id}`, { token: tokens.other });
    assert.equal(result.status, 403, "une autre entreprise ne peut pas consulter la candidature");

    result = await request(baseUrl, "/applications", { token: tokens.other });
    assert.equal(result.status, 200, "une entreprise voit sa liste");
    assert.equal(result.body.pagination.total, 0, "la liste d'une autre entreprise est isolée");

    result = await request(baseUrl, `/applications/${firstApplication.id}/notes`, {
      token: tokens.owner,
      method: "POST",
      body: { content: "À rappeler après vérification du portfolio." },
    });
    assert.equal(result.status, 201, "le recruteur peut ajouter une note interne");

    result = await request(baseUrl, `/applications/${firstApplication.id}/notes`, {
      token: tokens.member,
      method: "POST",
      body: { content: "Écriture interdite au membre." },
    });
    assert.equal(result.status, 403, "le membre en lecture seule ne peut pas ajouter de note");

    result = await request(baseUrl, `/applications/${firstApplication.id}`, { token: tokens.member });
    assert.equal(result.status, 200, "le membre peut consulter la candidature");
    assert.equal(result.body.data.internalNotes.length, 1, "le membre voit les notes internes");
    assert.equal(result.body.data.viewedAt, null, "la consultation du membre ne modifie pas la candidature");
    assert.equal(
      await ApplicationStatusHistory.count({ where: { applicationId: firstApplication.id, status: "VIEWED" } }),
      0,
      "la consultation du membre ne crée pas d'événement de lecture"
    );

    result = await request(baseUrl, `/applications/${firstApplication.id}`, { token: tokens.student });
    assert.equal(result.status, 200, "l'étudiant consulte sa candidature");
    assert.equal(result.body.data.status, "PENDING");
    assert.equal(result.body.data.internalNotes, undefined, "les notes internes ne sont pas exposées à l'étudiant");
    assert.equal(result.body.data.student.userId, undefined, "la réponse de candidature ne révèle pas l'identifiant étudiant");
    assert.equal(result.body.data.student.dateOfBirth, undefined, "la date de naissance n'est pas exposée dans une candidature");

    result = await request(baseUrl, `/applications/${firstApplication.id}`, {
      token: tokens.owner,
      method: "PUT",
      body: { status: "PRESELECTED" },
    });
    assert.equal(result.status, 200, "l'entreprise peut présélectionner");
    assert.equal(result.body.data.status, "PRESELECTED");

    result = await request(baseUrl, `/applications/${firstApplication.id}`, { token: tokens.student });
    assert.equal(result.body.data.status, "PRESELECTED", "l'étudiant voit le statut de présélection");

    result = await request(baseUrl, `/applications/${firstApplication.id}`, { token: tokens.owner });
    const preselectedEvent = result.body.data.statusHistory.find((event) => event.status === "PRESELECTED");
    assert.ok(preselectedEvent, "la présélection est inscrite dans l'historique");
    assert.equal(preselectedEvent.previousStatus, "PENDING", "l'historique conserve le statut précédent");
    assert.equal(preselectedEvent.changedBy.email, owner.email, "l'historique identifie l'auteur");

    result = await request(baseUrl, `/applications/${firstApplication.id}/notes`, {
      token: tokens.student,
      method: "POST",
      body: { content: "Accès interdit." },
    });
    assert.equal(result.status, 403, "l'étudiant ne peut pas accéder aux notes internes");

    result = await request(baseUrl, `/applications/${firstApplication.id}`, {
      token: tokens.member,
      method: "PUT",
      body: { status: "REVIEWING" },
    });
    assert.equal(result.status, 403, "le membre ne peut pas changer le statut");

    result = await request(baseUrl, `/applications/${firstApplication.id}/accept`, {
      token: tokens.owner,
      method: "PATCH",
    });
    assert.equal(result.status, 200, "l'entreprise peut accepter");

    result = await request(baseUrl, `/applications/${firstApplication.id}/reject`, {
      token: tokens.owner,
      method: "PATCH",
      body: { reason: "Décision définitive" },
    });
    assert.equal(result.status, 400, "une candidature acceptée ne peut pas être refusée ensuite");

    result = await request(baseUrl, `/applications/${firstApplication.id}`, {
      token: tokens.owner,
      method: "PUT",
      body: { status: "REVIEWING" },
    });
    assert.equal(result.status, 400, "une candidature acceptée ne peut pas être réouverte");

    result = await request(baseUrl, `/applications/${firstApplication.id}/withdraw`, {
      token: tokens.student,
      method: "PATCH",
    });
    assert.equal(result.status, 400, "l'étudiant ne peut pas modifier une décision d'acceptation");

    result = await request(baseUrl, `/applications/${secondApplication.id}/interview`, {
      token: tokens.owner,
      method: "PATCH",
      body: { date: "2030-05-10", time: "10:00", mode: "VISIOCONFERENCE" },
    });
    assert.equal(result.status, 200, "l'entreprise peut proposer un entretien");

    result = await request(baseUrl, `/applications/${secondApplication.id}/interview/respond`, {
      token: tokens.secondStudent,
      method: "PATCH",
      body: { accepted: true },
    });
    assert.equal(result.status, 200, "l'étudiant peut répondre à la proposition d'entretien");
    result = await request(baseUrl, `/applications/${secondApplication.id}/interview/respond`, {
      token: tokens.secondStudent,
      method: "PATCH",
      body: { accepted: false },
    });
    assert.equal(result.status, 400, "une réponse à un entretien déjà traitée ne peut pas être remplacée");

    await Application.update({ status: "REJECTED" }, { where: { id: secondApplication.id } });
    result = await request(baseUrl, `/applications/${secondApplication.id}/withdraw`, {
      token: tokens.secondStudent,
      method: "PATCH",
    });
    assert.equal(result.status, 400, "l'étudiant ne peut pas modifier une décision de refus");

    await Application.update({ status: "WITHDRAWN" }, { where: { id: secondApplication.id } });
    result = await request(baseUrl, `/applications/${secondApplication.id}`, {
      token: tokens.owner,
      method: "PUT",
      body: { status: "PENDING" },
    });
    assert.equal(result.status, 400, "une candidature retirée ne peut pas être réouverte");

    console.log("✅ Phase 14 candidatures: tests réussis");
  } finally {
    try {
      const applicationIds = applications.map((application) => application.id);
      if (applicationIds.length) {
        await ApplicationNote.destroy({ where: { applicationId: applicationIds } });
        await ApplicationStatusHistory.destroy({ where: { applicationId: applicationIds } });
        await Application.destroy({ where: { id: applicationIds } });
      }
      if (users.length) await Notification.destroy({ where: { userId: users.map((user) => user.id) } });
      if (profiles.length) {
        await StudentSkill.destroy({ where: { studentId: profiles.map((profile) => profile.id) } });
        await StudentProfile.destroy({ where: { id: profiles.map((profile) => profile.id) } });
      }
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
  console.error("❌ Phase 14 candidatures échouée:", error);
  process.exitCode = 1;
});
