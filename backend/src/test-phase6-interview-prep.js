const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const app = require("./app");
const { signToken } = require("./utils/jwt");
const {
  sequelize,
  User,
  Domain,
  StudentProfile,
  InterviewQuestion,
  InterviewPracticeSession,
  InterviewPracticeAnswer,
} = require("./models");
const { INTERVIEW_QUESTION_TYPES } = require("./utils/constants");

const suffix = Date.now();
const passwordHash = bcrypt.hashSync("Phase6Test!", 10);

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
  const profiles = [];
  const questions = [];
  const sessions = [];
  let domain;

  try {
    const [admin, studentUser, otherStudentUser, companyUser] = await Promise.all([
      User.create({ email: `phase6-admin-${suffix}@test.local`, passwordHash, role: "ADMIN" }),
      User.create({ email: `phase6-student-${suffix}@test.local`, passwordHash, role: "STUDENT" }),
      User.create({ email: `phase6-other-student-${suffix}@test.local`, passwordHash, role: "STUDENT" }),
      User.create({ email: `phase6-company-${suffix}@test.local`, passwordHash, role: "COMPANY" }),
    ]);
    users.push(admin, studentUser, otherStudentUser, companyUser);

    domain = await Domain.create({
      name: `Phase 6 ${suffix}`,
      slug: `phase-6-${suffix}`,
      isActive: true,
      displayOrder: 99,
    });
    const [student, otherStudent] = await Promise.all([
      StudentProfile.create({ userId: studentUser.id, firstName: "Awa", lastName: "Diop" }),
      StudentProfile.create({ userId: otherStudentUser.id, firstName: "Moussa", lastName: "Fall" }),
    ]);
    profiles.push(student, otherStudent);

    const generalQuestions = await InterviewQuestion.bulkCreate(
      Array.from({ length: 6 }, (_, index) => ({
        type: INTERVIEW_QUESTION_TYPES.FREQUENT,
        question: `Question générale de test ${suffix}-${index}`,
        advice: `Conseil général de test ${suffix}-${index}`,
        displayOrder: index + 1,
        isActive: true,
      }))
    );
    const domainQuestions = await InterviewQuestion.bulkCreate([
      {
        type: INTERVIEW_QUESTION_TYPES.DOMAIN,
        domainId: domain.id,
        question: `Question métier test ${suffix}-1`,
        advice: `Conseil métier test ${suffix}-1`,
        displayOrder: 1,
        isActive: true,
      },
      {
        type: INTERVIEW_QUESTION_TYPES.DOMAIN,
        domainId: domain.id,
        question: `Question métier test ${suffix}-2`,
        advice: `Conseil métier test ${suffix}-2`,
        displayOrder: 2,
        isActive: true,
      },
    ]);
    questions.push(...generalQuestions, ...domainQuestions);

    const tokens = {
      admin: signToken({ userId: admin.id, role: admin.role }),
      student: signToken({ userId: studentUser.id, role: studentUser.role }),
      otherStudent: signToken({ userId: otherStudentUser.id, role: otherStudentUser.role }),
      company: signToken({ userId: companyUser.id, role: companyUser.role }),
    };

    let result = await request(baseUrl, "/admin/interview-questions", {
      token: tokens.student,
      method: "POST",
      body: {
        type: "FREQUENT",
        domainId: null,
        question: "Question interdite au rôle étudiant",
        advice: "Conseil de test",
        displayOrder: 1,
        isActive: true,
      },
    });
    assert.equal(result.status, 403, "seul l'admin gère la banque");

    result = await request(baseUrl, "/interview-prep/questions", { token: tokens.company });
    assert.equal(result.status, 403, "l'espace de préparation est réservé aux étudiants");
    result = await request(baseUrl, "/interview-prep/questions", { token: tokens.student });
    assert.equal(result.status, 200);
    assert.ok(result.body.data.every((question) => question.type === INTERVIEW_QUESTION_TYPES.FREQUENT));
    const frequentQuestionIds = new Set(result.body.data.map((question) => question.id));

    result = await request(baseUrl, "/admin/interview-questions", {
      token: tokens.admin,
      method: "POST",
      body: {
        type: "DOMAIN",
        domainId: domain.id,
        question: `Question administrée ${suffix}`,
        advice: "Conseil ajouté par l'administration.",
        displayOrder: 3,
        isActive: true,
      },
    });
    assert.equal(result.status, 201, "l'admin peut créer une question de domaine");
    const managedQuestion = result.body.data;
    questions.push({ id: managedQuestion.id });

    result = await request(baseUrl, `/admin/interview-questions/${managedQuestion.id}`, {
      token: tokens.admin,
      method: "PUT",
      body: {
        type: "DOMAIN",
        domainId: domain.id,
        question: `Question administrée modifiée ${suffix}`,
        advice: "Conseil administré mis à jour.",
        displayOrder: 4,
        isActive: true,
      },
    });
    assert.equal(result.status, 200, "l'admin peut modifier le contenu et l'ordre");

    result = await request(baseUrl, `/admin/interview-questions/${managedQuestion.id}/active`, {
      token: tokens.admin,
      method: "PATCH",
      body: { isActive: false },
    });
    assert.equal(result.status, 200, "l'admin peut désactiver une question sans la supprimer");

    result = await request(baseUrl, "/interview-prep/sessions", {
      token: tokens.student,
      method: "POST",
      body: {},
    });
    assert.equal(result.status, 201, "l'étudiant peut démarrer une simulation générale");
    assert.equal(result.body.data.answers.length, 5);
    assert.ok(result.body.data.answers.every((answer) => frequentQuestionIds.has(answer.questionId)));
    sessions.push(result.body.data.id);

    result = await request(baseUrl, `/interview-prep/questions?domainId=${domain.id}`, { token: tokens.student });
    assert.equal(result.status, 200);
    assert.ok(result.body.data.some((question) => question.id === domainQuestions[0].id));
    assert.ok(!result.body.data.some((question) => question.id === managedQuestion.id), "les questions désactivées ne sont pas montrées");

    result = await request(baseUrl, "/interview-prep/sessions", {
      token: tokens.student,
      method: "POST",
      body: { domainId: domain.id },
    });
    assert.equal(result.status, 201, "l'étudiant peut démarrer une simulation par domaine");
    const practice = result.body.data;
    sessions.push(practice.id);
    assert.equal(practice.answers.length, 5);
    assert.equal(practice.answers.filter((answer) => domainQuestions.some((question) => question.id === answer.questionId)).length, 1);

    const domainAnswer = practice.answers.find((answer) =>
      domainQuestions.some((question) => question.id === answer.questionId)
    );
    const sourceDomainQuestion = domainQuestions.find((question) => question.id === domainAnswer.questionId);
    const originalQuestionText = domainAnswer.question;
    result = await request(baseUrl, `/admin/interview-questions/${domainAnswer.questionId}`, {
      token: tokens.admin,
      method: "PUT",
      body: {
        type: "DOMAIN",
        domainId: domain.id,
        question: `Question éditée après simulation ${suffix}`,
        advice: "Conseil édité après simulation.",
        displayOrder: 5,
        isActive: true,
      },
    });
    assert.equal(result.status, 200);

    result = await request(baseUrl, `/interview-prep/sessions/${practice.id}`, { token: tokens.student });
    assert.equal(result.status, 200);
    assert.equal(result.body.data.answers.find((answer) => answer.id === domainAnswer.id).question, originalQuestionText);
    assert.equal(result.body.data.answers.find((answer) => answer.id === domainAnswer.id).advice, sourceDomainQuestion.advice);

    result = await request(baseUrl, `/interview-prep/sessions/${practice.id}`, { token: tokens.otherStudent });
    assert.equal(result.status, 404, "un étudiant ne peut pas consulter la session d'un autre");

    result = await request(baseUrl, "/interview-prep/sessions", { token: tokens.otherStudent });
    assert.equal(result.status, 200);
    assert.equal(result.body.data.length, 0, "l'historique est isolé par étudiant");

    const assessments = practice.answers.map((answer, index) => ({
      answerId: answer.id,
      clarityScore: index === 0 ? 2 : 4,
      relevanceScore: 4,
      exampleScore: 4,
      structureScore: 4,
    }));
    result = await request(baseUrl, `/interview-prep/sessions/${practice.id}/self-assessment`, {
      token: tokens.student,
      method: "PUT",
      body: { assessments },
    });
    assert.equal(result.status, 400, "l'auto-évaluation attend que toutes les réponses soient enregistrées");

    let savedSession;
    for (const answer of practice.answers) {
      result = await request(baseUrl, `/interview-prep/sessions/${practice.id}/answers/${answer.id}`, {
        token: tokens.student,
        method: "PUT",
        body: { answer: `Réponse de test à la question ${answer.position}.` },
      });
      assert.equal(result.status, 200, "l'étudiant peut enregistrer ses propres réponses");
      savedSession = result.body.data;
    }

    result = await request(baseUrl, `/interview-prep/sessions/${practice.id}/self-assessment`, {
      token: tokens.student,
      method: "PUT",
      body: { assessments },
    });
    assert.equal(result.status, 200, "l'étudiant peut s'auto-évaluer après avoir répondu");
    savedSession = result.body.data;
    assert.ok(savedSession.improvementAreas.includes("Clarté de l'expression"));

    const revisedAnswer = savedSession.answers[0];
    result = await request(baseUrl, `/interview-prep/sessions/${practice.id}/answers/${revisedAnswer.id}`, {
      token: tokens.student,
      method: "PUT",
      body: { answer: "Réponse révisée après réflexion." },
    });
    assert.equal(result.status, 200);
    assert.equal(result.body.data.answers[0].selfAssessment.clarity, null, "modifier une réponse invalide son ancienne auto-évaluation");

    const revisedAssessments = assessments.map((assessment) => ({ ...assessment }));
    revisedAssessments[0] = { ...revisedAssessments[0], answerId: revisedAnswer.id, clarityScore: 3 };
    result = await request(baseUrl, `/interview-prep/sessions/${practice.id}/self-assessment`, {
      token: tokens.student,
      method: "PUT",
      body: { assessments: revisedAssessments },
    });
    assert.equal(result.status, 200);

    result = await request(baseUrl, `/interview-prep/sessions/${practice.id}/complete`, {
      token: tokens.student,
      method: "PATCH",
    });
    assert.equal(result.status, 200, "la session se termine après réponses et auto-évaluation");
    assert.equal(result.body.data.status, "COMPLETED");
    assert.equal(result.body.data.improvementAreas.length, 0);

    result = await request(baseUrl, `/interview-prep/sessions/${practice.id}/answers/${revisedAnswer.id}`, {
      token: tokens.student,
      method: "PUT",
      body: { answer: "Modification interdite après validation." },
    });
    assert.equal(result.status, 409, "une session terminée est en lecture seule");

    result = await request(baseUrl, "/interview-prep/sessions", { token: tokens.student });
    assert.equal(result.status, 200);
    assert.equal(result.body.data.find((item) => item.id === practice.id).status, "COMPLETED", "la session terminée figure dans l'historique");

    result = await request(baseUrl, `/admin/interview-questions?search=${suffix}`, { token: tokens.admin });
    assert.equal(result.status, 200);
    assert.ok(result.body.data.some((question) => question.id === managedQuestion.id));

    console.log("✅ Phase 6 préparation aux entretiens : tests réussis");
  } finally {
    try {
      if (sessions.length) await InterviewPracticeSession.destroy({ where: { id: sessions } });
      if (questions.length) await InterviewQuestion.destroy({ where: { id: questions.map((question) => question.id) } });
      if (profiles.length) await StudentProfile.destroy({ where: { id: profiles.map((profile) => profile.id) } });
      if (domain) await Domain.destroy({ where: { id: domain.id } });
      if (users.length) await User.destroy({ where: { id: users.map((user) => user.id) } });
    } finally {
      await new Promise((resolve) => server.close(resolve));
      await sequelize.close();
    }
  }
}

run().catch((error) => {
  console.error("❌ Phase 6 préparation aux entretiens échouée :", error);
  process.exitCode = 1;
});
