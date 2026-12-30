const { sequelize, Domain, InterviewQuestion } = require("../models");
const { INTERVIEW_QUESTION_TYPES } = require("../utils/constants");

const FREQUENT_QUESTIONS = [
  {
    seedKey: "frequent-introduction",
    question: "Présentez-vous et expliquez le lien entre votre parcours et ce stage.",
    advice: "Résumez votre formation, les compétences utiles et votre objectif en quelques phrases.",
    displayOrder: 1,
  },
  {
    seedKey: "frequent-motivation",
    question: "Pourquoi avez-vous choisi cette offre et cette entreprise ?",
    advice: "Appuyez-vous sur des éléments réellement présents dans l'offre et reliez-les à votre projet.",
    displayOrder: 2,
  },
  {
    seedKey: "frequent-skill-example",
    question: "Donnez un exemple concret d'une compétence utile pour ce stage.",
    advice: "Précisez le contexte, votre contribution personnelle et le résultat obtenu.",
    displayOrder: 3,
  },
  {
    seedKey: "frequent-challenge",
    question: "Parlez d'une difficulté rencontrée et de la manière dont vous l'avez abordée.",
    advice: "Expliquez votre démarche, quand demander de l'aide et ce que vous en avez appris, sans rejeter la faute.",
    displayOrder: 4,
  },
  {
    seedKey: "frequent-organization",
    question: "Comment vous organisez-vous lorsque plusieurs tâches ou échéances se présentent ?",
    advice: "Exposez vos critères de priorité et la façon dont vous signalez un risque de retard.",
    displayOrder: 5,
  },
  {
    seedKey: "frequent-learning-goals",
    question: "Qu'aimeriez-vous apprendre et apporter pendant ce stage ?",
    advice: "Nommez un objectif précis et une contribution réaliste, en lien avec l'offre.",
    displayOrder: 6,
  },
];

const DOMAIN_QUESTIONS = [
  {
    slug: "informatique-numerique",
    question: "Décrivez un projet auquel vous avez contribué et justifiez un choix technique.",
    advice: "Distinguez votre travail de celui de l'équipe et expliquez les compromis du choix.",
  },
  {
    slug: "finance-comptabilite",
    question: "Comment vérifieriez-vous une différence entre une pièce justificative et une écriture ?",
    advice: "Décrivez les contrôles et la traçabilité, puis le signalement de l'écart selon la procédure.",
  },
  {
    slug: "gestion-commerce",
    question: "Comment découvrir le besoin d'un client avant de lui proposer une solution ?",
    advice: "Parlez d'écoute, de questions de clarification et d'un suivi adapté.",
  },
  {
    slug: "marketing-communication",
    question: "Comment évalueriez-vous une petite campagne numérique ?",
    advice: "Partez d'un objectif, d'un public et d'indicateurs cohérents avec le résultat recherché.",
  },
  {
    slug: "droit-sciences-juridiques",
    question: "Comment préparer une recherche juridique fiable ?",
    advice: "Vérifiez le texte applicable, sa date, son champ et la fiabilité des sources avant de synthétiser.",
  },
  {
    slug: "sante-medecine",
    question: "Comment réagiriez-vous si une situation dépasse votre niveau d'intervention en stage ?",
    advice: "Respectez les protocoles, la confidentialité et sollicitez le professionnel encadrant.",
  },
  {
    slug: "agriculture-agronomie",
    question: "Quelles observations recueilleriez-vous avant de proposer une piste d'amélioration à une exploitation ?",
    advice: "Tenez compte du contexte local, documentez les observations et confrontez les hypothèses à l'encadrement.",
  },
  {
    slug: "btp-genie-civil",
    question: "Comment vérifieriez-vous qu'un relevé ou document correspond aux éléments observés sur le chantier ?",
    advice: "Expliquez les vérifications et le signalement d'un écart, sans sortir de votre rôle.",
  },
  {
    slug: "genie-industriel",
    question: "Que feriez-vous face à un défaut récurrent dans un processus ?",
    advice: "Décrivez l'observation, la consignation et l'escalade selon les règles de sécurité et de qualité.",
  },
  {
    slug: "education-formation",
    question: "Comment adapteriez-vous une explication à un apprenant qui ne comprend pas ?",
    advice: "Reformulez, variez l'exemple et vérifiez la compréhension.",
  },
  {
    slug: "logistique-transport",
    question: "Comment traiteriez-vous un écart entre le stock théorique et le comptage ?",
    advice: "Recherchez les mouvements et pièces justificatives, tracez l'écart et alertez avant toute correction.",
  },
  {
    slug: "design-creation",
    question: "Comment passez-vous d'un besoin utilisateur à une proposition de design ?",
    advice: "Clarifiez l'objectif et les contraintes, présentez une piste et intégrez les retours.",
  },
  {
    slug: "sciences-recherche",
    question: "Que faites-vous si les résultats d'une expérience ne correspondent pas à l'hypothèse ?",
    advice: "Vérifiez et documentez la méthode, conservez les résultats et discutez-en sans les altérer.",
  },
  {
    slug: "environnement-developpement-durable",
    question: "Comment mesurer l'effet d'une action environnementale ?",
    advice: "Définissez un état de référence et des indicateurs vérifiables avant de tirer une conclusion.",
  },
  {
    slug: "administration-services-publics",
    question: "Comment traiter une demande incomplète d'un usager ?",
    advice: "Identifiez les informations manquantes, expliquez la suite et respectez les règles de confidentialité.",
  },
  {
    slug: "hotellerie-tourisme",
    question: "Comment répondriez-vous à une réclamation pendant un service chargé ?",
    advice: "Écoutez, restez courtois, proposez une suite conforme aux règles et informez l'équipe.",
  },
  {
    slug: "energie-electricite",
    question: "Comment réagiriez-vous à un problème observé sur un équipement que vous n'êtes pas habilité à manipuler ?",
    advice: "N'intervenez pas, appliquez les consignes de sécurité et prévenez votre encadrant.",
  },
  {
    slug: "autre",
    question: "Comment une expérience ou un projet personnel vous a-t-il préparé à ce stage ?",
    advice: "Mettez en avant une compétence transférable et illustrez-la par un exemple concret.",
  },
];

async function seed() {
  let created = 0;
  let existing = 0;

  for (const item of FREQUENT_QUESTIONS) {
    const question = await InterviewQuestion.findOne({ where: { seedKey: item.seedKey } })
      || await InterviewQuestion.findOne({
        where: {
          type: INTERVIEW_QUESTION_TYPES.FREQUENT,
          domainId: null,
          question: item.question,
        },
      });
    if (question) {
      if (!question.seedKey) {
        question.seedKey = item.seedKey;
        await question.save();
      }
      existing += 1;
      continue;
    }

    await InterviewQuestion.create({
      ...item,
      type: INTERVIEW_QUESTION_TYPES.FREQUENT,
      domainId: null,
      isActive: true,
    });
    created += 1;
  }

  for (const item of DOMAIN_QUESTIONS) {
    const domain = await Domain.findOne({ where: { slug: item.slug } });
    if (!domain) throw new Error(`Domaine manquant pour le jeu de questions : ${item.slug}`);

    const seedKey = `domain-${item.slug}`;
    const question = await InterviewQuestion.findOne({ where: { seedKey } })
      || await InterviewQuestion.findOne({
        where: {
          type: INTERVIEW_QUESTION_TYPES.DOMAIN,
          domainId: domain.id,
          question: item.question,
        },
      });
    if (question) {
      if (!question.seedKey) {
        question.seedKey = seedKey;
        await question.save();
      }
      existing += 1;
      continue;
    }

    await InterviewQuestion.create({
      question: item.question,
      advice: item.advice,
      type: INTERVIEW_QUESTION_TYPES.DOMAIN,
      seedKey,
      domainId: domain.id,
      displayOrder: 1,
      isActive: true,
    });
    created += 1;
  }

  console.log(`Questions de préparation : ${created} créées, ${existing} déjà présentes.`);
}

seed()
  .catch((error) => {
    console.error("Échec du chargement des questions de préparation :", error);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
