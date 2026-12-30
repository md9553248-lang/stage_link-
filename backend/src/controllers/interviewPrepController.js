const { Op } = require("sequelize");
const { randomInt } = require("node:crypto");
const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const {
  Domain,
  InterviewQuestion,
  InterviewPracticeSession,
  InterviewPracticeAnswer,
  StudentProfile,
  sequelize,
} = require("../models");
const { INTERVIEW_QUESTION_TYPES, INTERVIEW_PRACTICE_STATUSES } = require("../utils/constants");

const SELF_ASSESSMENT_LABELS = {
  clarityScore: "Clarté de l'expression",
  relevanceScore: "Pertinence de la réponse",
  exampleScore: "Exemple concret",
  structureScore: "Structure de la réponse",
};

function chooseRandom(items, count) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(index + 1);
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled.slice(0, count);
}

function improvementAreas(answers) {
  const lowScores = new Set();
  answers.forEach((answer) => {
    Object.entries(SELF_ASSESSMENT_LABELS).forEach(([field, label]) => {
      if (answer[field] !== null && answer[field] < 3) lowScores.add(label);
    });
  });
  return [...lowScores];
}

function serializeAnswer(answer) {
  const data = answer.toJSON();
  return {
    id: data.id,
    questionId: data.questionId,
    position: data.position,
    question: data.questionSnapshot,
    advice: data.adviceSnapshot,
    answer: data.answer,
    selfAssessment: {
      clarity: data.clarityScore,
      relevance: data.relevanceScore,
      example: data.exampleScore,
      structure: data.structureScore,
    },
    improvementAreas: improvementAreas([data]),
  };
}

function serializeSession(session, answers) {
  const data = session.toJSON();
  return {
    id: data.id,
    domainId: data.domainId,
    domain: data.domainNameSnapshot,
    status: data.status,
    createdAt: data.createdAt,
    completedAt: data.completedAt,
    answers: answers.map(serializeAnswer),
    improvementAreas: improvementAreas(answers),
  };
}

function serializeQuestion(question) {
  const data = question.toJSON();
  return {
    id: data.id,
    type: data.type,
    domainId: data.domainId,
    domain: data.domain || null,
    question: data.question,
    advice: data.advice,
    displayOrder: data.displayOrder,
  };
}

async function findStudentProfile(userId) {
  const student = await StudentProfile.findOne({ where: { userId } });
  if (!student) throw ApiError.notFound("Profil étudiant introuvable");
  return student;
}

async function findOwnedSession(studentId, sessionId, transaction) {
  const session = await InterviewPracticeSession.findOne({
    where: { id: sessionId, studentId },
    transaction,
    lock: transaction ? transaction.LOCK.UPDATE : undefined,
  });
  if (!session) throw ApiError.notFound("Session d'entraînement introuvable");
  return session;
}

async function getSessionDetails(studentId, sessionId) {
  const session = await findOwnedSession(studentId, sessionId);
  const answers = await InterviewPracticeAnswer.findAll({
    where: { sessionId: session.id },
    order: [["position", "ASC"]],
  });
  return serializeSession(session, answers);
}

const listQuestions = asyncHandler(async (req, res) => {
  const where = { isActive: true };
  if (req.query.domainId) {
    const domain = await Domain.findOne({ where: { id: req.query.domainId, isActive: true } });
    if (!domain) throw ApiError.notFound("Domaine introuvable");
    where[Op.or] = [
      { type: INTERVIEW_QUESTION_TYPES.FREQUENT },
      { type: INTERVIEW_QUESTION_TYPES.DOMAIN, domainId: domain.id },
    ];
  } else {
    where.type = INTERVIEW_QUESTION_TYPES.FREQUENT;
  }

  const questions = await InterviewQuestion.findAll({
    where,
    include: [{ model: Domain, as: "domain", attributes: ["id", "name"], required: false }],
    order: [["displayOrder", "ASC"], ["createdAt", "ASC"]],
  });
  return sendSuccess(res, { message: "Questions de préparation", data: questions.map(serializeQuestion) });
});

const startSession = asyncHandler(async (req, res) => {
  const student = await findStudentProfile(req.user.id);
  const domainId = req.body.domainId || null;
  let domain = null;
  if (domainId) {
    domain = await Domain.findOne({ where: { id: domainId, isActive: true } });
    if (!domain) throw ApiError.notFound("Domaine introuvable");
  }

  const generalQuestions = await InterviewQuestion.findAll({
    where: { type: INTERVIEW_QUESTION_TYPES.FREQUENT, isActive: true },
    order: [["displayOrder", "ASC"], ["createdAt", "ASC"]],
  });
  if (generalQuestions.length < (domain ? 4 : 5)) {
    throw ApiError.badRequest("La banque ne contient pas assez de questions fréquentes actives pour cette simulation");
  }

  let questions;
  if (domain) {
    const domainQuestions = await InterviewQuestion.findAll({
      where: { type: INTERVIEW_QUESTION_TYPES.DOMAIN, domainId: domain.id, isActive: true },
      order: [["displayOrder", "ASC"], ["createdAt", "ASC"]],
    });
    if (domainQuestions.length === 0) {
      throw ApiError.badRequest("Aucune question active n'est disponible pour ce domaine");
    }
    questions = [
      ...chooseRandom(domainQuestions, 1),
      ...chooseRandom(generalQuestions, 4),
    ];
  } else {
    questions = chooseRandom(generalQuestions, 5);
  }

  const sessionId = await sequelize.transaction(async (transaction) => {
    const session = await InterviewPracticeSession.create({
      studentId: student.id,
      domainId: domain?.id || null,
      domainNameSnapshot: domain?.name || null,
      status: INTERVIEW_PRACTICE_STATUSES.IN_PROGRESS,
    }, { transaction });

    await InterviewPracticeAnswer.bulkCreate(
      questions.map((question, index) => ({
        sessionId: session.id,
        questionId: question.id,
        position: index + 1,
        questionSnapshot: question.question,
        adviceSnapshot: question.advice,
      })),
      { transaction }
    );
    return session.id;
  });

  const data = await getSessionDetails(student.id, sessionId);
  return sendSuccess(res, { statusCode: 201, message: "Simulation démarrée", data });
});

const listSessions = asyncHandler(async (req, res) => {
  const student = await findStudentProfile(req.user.id);
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Number.parseInt(req.query.limit, 10) || 20, 50);
  const { rows, count } = await InterviewPracticeSession.findAndCountAll({
    where: { studentId: student.id },
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
  });

  const sessionIds = rows.map((session) => session.id);
  const answers = sessionIds.length
    ? await InterviewPracticeAnswer.findAll({
      where: { sessionId: { [Op.in]: sessionIds } },
      order: [["position", "ASC"]],
    })
    : [];
  const bySession = new Map();
  answers.forEach((answer) => {
    const group = bySession.get(answer.sessionId) || [];
    group.push(answer);
    bySession.set(answer.sessionId, group);
  });

  return sendSuccess(res, {
    message: "Historique des entraînements",
    data: rows.map((session) => {
      const sessionAnswers = bySession.get(session.id) || [];
      return {
        id: session.id,
        domain: session.domainNameSnapshot,
        status: session.status,
        createdAt: session.createdAt,
        completedAt: session.completedAt,
        questionCount: sessionAnswers.length,
        answeredCount: sessionAnswers.filter((answer) => answer.answer?.trim()).length,
        improvementAreas: improvementAreas(sessionAnswers),
      };
    }),
    pagination: { page, limit, total: count, pages: Math.ceil(count / limit) || 0 },
  });
});

const getSession = asyncHandler(async (req, res) => {
  const student = await findStudentProfile(req.user.id);
  const data = await getSessionDetails(student.id, req.params.sessionId);
  return sendSuccess(res, { message: "Session d'entraînement", data });
});

const saveAnswer = asyncHandler(async (req, res) => {
  const student = await findStudentProfile(req.user.id);
  await sequelize.transaction(async (transaction) => {
    const session = await findOwnedSession(student.id, req.params.sessionId, transaction);
    if (session.status !== INTERVIEW_PRACTICE_STATUSES.IN_PROGRESS) {
      throw ApiError.conflict("Cette simulation est terminée et ne peut plus être modifiée");
    }
    const answer = await InterviewPracticeAnswer.findOne({
      where: { id: req.params.answerId, sessionId: session.id },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!answer) throw ApiError.notFound("Question introuvable dans cette simulation");

    if (answer.answer !== req.body.answer) {
      answer.answer = req.body.answer;
      answer.clarityScore = null;
      answer.relevanceScore = null;
      answer.exampleScore = null;
      answer.structureScore = null;
    }
    await answer.save({ transaction });
  });

  const data = await getSessionDetails(student.id, req.params.sessionId);
  return sendSuccess(res, { message: "Réponse enregistrée", data });
});

const saveSelfAssessment = asyncHandler(async (req, res) => {
  const student = await findStudentProfile(req.user.id);
  await sequelize.transaction(async (transaction) => {
    const session = await findOwnedSession(student.id, req.params.sessionId, transaction);
    if (session.status !== INTERVIEW_PRACTICE_STATUSES.IN_PROGRESS) {
      throw ApiError.conflict("Cette simulation est terminée et ne peut plus être modifiée");
    }

    const answers = await InterviewPracticeAnswer.findAll({
      where: { sessionId: session.id },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (answers.length !== 5 || answers.some((answer) => !answer.answer?.trim())) {
      throw ApiError.badRequest("Répondez à toutes les questions avant de vous auto-évaluer");
    }

    const assessmentByAnswer = new Map(req.body.assessments.map((assessment) => [assessment.answerId, assessment]));
    if (assessmentByAnswer.size !== answers.length || answers.some((answer) => !assessmentByAnswer.has(answer.id))) {
      throw ApiError.badRequest("L'auto-évaluation doit correspondre aux questions de cette session");
    }

    await Promise.all(answers.map((answer) => {
      const assessment = assessmentByAnswer.get(answer.id);
      answer.clarityScore = assessment.clarityScore;
      answer.relevanceScore = assessment.relevanceScore;
      answer.exampleScore = assessment.exampleScore;
      answer.structureScore = assessment.structureScore;
      return answer.save({ transaction });
    }));
  });

  const data = await getSessionDetails(student.id, req.params.sessionId);
  return sendSuccess(res, { message: "Auto-évaluation enregistrée", data });
});

const completeSession = asyncHandler(async (req, res) => {
  const student = await findStudentProfile(req.user.id);
  await sequelize.transaction(async (transaction) => {
    const session = await findOwnedSession(student.id, req.params.sessionId, transaction);
    if (session.status === INTERVIEW_PRACTICE_STATUSES.COMPLETED) return;

    const answers = await InterviewPracticeAnswer.findAll({
      where: { sessionId: session.id },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    const allRated = answers.length === 5 && answers.every((answer) =>
      !!answer.answer?.trim()
      && answer.clarityScore !== null
      && answer.relevanceScore !== null
      && answer.exampleScore !== null
      && answer.structureScore !== null
    );
    if (!allRated) {
      throw ApiError.badRequest("Répondez à chaque question et complétez les quatre critères d'auto-évaluation avant de terminer");
    }

    session.status = INTERVIEW_PRACTICE_STATUSES.COMPLETED;
    session.completedAt = new Date();
    await session.save({ transaction });
  });

  const data = await getSessionDetails(student.id, req.params.sessionId);
  return sendSuccess(res, { message: "Entraînement terminé", data });
});

module.exports = {
  listQuestions,
  startSession,
  listSessions,
  getSession,
  saveAnswer,
  saveSelfAssessment,
  completeSession,
};
