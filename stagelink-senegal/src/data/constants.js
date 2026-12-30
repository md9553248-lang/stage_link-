export const REGIONS = [
  "Dakar",
  "Thiès",
  "Saint-Louis",
  "Diourbel",
  "Kaolack",
  "Ziguinchor",
  "Louga",
  "Fatick",
  "Matam",
  "Tambacounda",
  "Kédougou",
  "Kaffrine",
  "Sédhiou",
  "Kolda",
];

export const DOMAINS = [
  "Informatique & Numérique",
  "Finance & Comptabilité",
  "Gestion & Commerce",
  "Marketing & Communication",
  "Droit & Sciences Juridiques",
  "Santé & Médecine",
  "Agriculture & Agronomie",
  "BTP & Génie Civil",
  "Génie Industriel",
  "Éducation & Formation",
  "Logistique & Transport",
  "Design & Création",
  "Sciences & Recherche",
  "Environnement & Développement Durable",
  "Administration & Services Publics",
  "Hôtellerie & Tourisme",
  "Énergie & Électricité",
  "Autre",
];

export const JOB_TYPES = [
  "Stage académique",
  "Stage professionnel",
  "Stage pré-emploi",
];

export const DURATIONS = ["1 mois", "2 mois", "3 mois", "6 mois"];

export const WORK_MODES = ["Sur site", "Hybride", "Télétravail"];

export const SORT_OPTIONS = [
  { value: "recent", label: "Plus récentes" },
  { value: "oldest", label: "Plus anciennes" },
  { value: "duration", label: "Durée" },
  { value: "title", label: "Titre (A-Z)" },
];

// Keys match the backend's APPLICATION_STATUSES enum exactly (see
// backend/src/utils/constants.js) so API responses can be used directly.
export const APPLICATION_STATUSES = {
  PENDING: { label: "Envoyée", tone: "accent", dot: "#D98E2B" },
  REVIEWING: { label: "En cours d'examen", tone: "accent", dot: "#D98E2B" },
  PRESELECTED: { label: "En cours d'examen", tone: "accent", dot: "#1F9463" },
  INTERVIEW: { label: "Entretien", tone: "accent", dot: "#1F9463" },
  ACCEPTED: { label: "Acceptée", tone: "success", dot: "#146B47" },
  REJECTED: { label: "Refusée", tone: "danger", dot: "#C1462F" },
  WITHDRAWN: { label: "Retirée", tone: "neutral", dot: "#9AA89F" },
};

export const APPLICATION_TYPE_LABELS = {
  JOB_OFFER: "Candidature à une offre",
  SPONTANEOUS_REQUEST: "Demande spontanée",
};

export const REJECTION_REASONS = [
  "Profil non correspondant",
  "Poste déjà pourvu",
  "Disponibilité incompatible",
  "Autre",
];

export const INTERVIEW_MODE_LABELS = {
  PRESENTIEL: "Présentiel",
  VISIOCONFERENCE: "Visioconférence",
  TELEPHONE: "Téléphone",
};

export const STUDY_LEVELS = [
  "CAP / BEP",
  "Baccalauréat",
  "BTS",
  "DUT",
  "Licence 1",
  "Licence 2",
  "Licence 3",
  "Licence (général)",
  "Master 1",
  "Master 2",
  "Master (général)",
  "Doctorat",
];

export const SECTORS = [
  "Technologie & Numérique",
  "Télécommunications",
  "Banque, Finance & Assurance",
  "Comptabilité & Audit",
  "Conseil & Audit",
  "Industrie & Énergie",
  "BTP & Construction",
  "Commerce & Grande Distribution",
  "Agriculture, Élevage & Pêche",
  "Santé & Pharmacie",
  "Transport & Logistique",
  "Tourisme, Hôtellerie & Restauration",
  "Éducation & Enseignement",
  "Administration & Secteur Public",
  "Communication, Médias & Publicité",
  "ONG & Organisations Internationales",
  "Autre secteur",
];

export const LANGUAGES = [
  { name: "Français", level: "Courant" },
  { name: "Wolof", level: "Langue maternelle" },
  { name: "Anglais", level: "Intermédiaire" },
];

// ── Profil professionnel étudiant (Phase 6) ──────────────────────
// Labels affichés dans l'interface — les codes correspondants côté
// backend sont dans backend/src/utils/constants.js.
export const EXPERIENCE_TYPE_LABELS = {
  STAGE: "Stage",
  EMPLOI: "Emploi",
  FREELANCE: "Freelance",
  PROJET: "Projet",
  BENEVOLAT: "Bénévolat",
  AUTRE: "Autre",
};

export const SKILL_LEVEL_LABELS = {
  DEBUTANT: "Débutant",
  INTERMEDIAIRE: "Intermédiaire",
  AVANCE: "Avancé",
  EXPERT: "Expert",
};

export const LANGUAGE_LEVEL_LABELS = {
  DEBUTANT: "Débutant",
  INTERMEDIAIRE: "Intermédiaire",
  COURANT: "Courant",
  LANGUE_MATERNELLE: "Langue maternelle",
};

// ── Espace Entreprise & Vérification (Phase 11) ───────────────────────
export const COMPANY_SIZES = [
  "1 - 10 employés",
  "11 - 50 employés",
  "51 - 200 employés",
  "201 - 500 employés",
  "501 - 1000 employés",
  "Plus de 1000 employés",
];

export const VERIFICATION_STATUSES = {
  UNVERIFIED: { label: "Non vérifiée", tone: "neutral", badge: null },
  PENDING: { label: "Vérification en cours", tone: "accent", dot: "#D98E2B", badge: "En attente" },
  VERIFIED: { label: "Entreprise vérifiée", tone: "success", dot: "#146B47", badge: "Vérifiée" },
  REJECTED: { label: "Vérification refusée", tone: "danger", dot: "#C1462F", badge: "Refusée" },
  SUSPENDED: { label: "Suspendue", tone: "danger", dot: "#C1462F", badge: "Suspendue" },
};

export const TEAM_ROLES = {
  OWNER: { label: "Propriétaire", description: "Accès total, gestion de l'équipe et vérification" },
  ADMIN: { label: "Administrateur", description: "Gestion des offres, candidatures et membres" },
  RECRUITER: { label: "Recruteur", description: "Gestion des offres, candidatures et messagerie" },
  MEMBER: { label: "Membre", description: "Consultation et accès limité" },
};

export const VERIFICATION_DOC_TYPES = {
  REGISTRATION_DOCUMENT: "Registre de commerce / RCCM",
  BUSINESS_DOCUMENT: "Attestation NINEA / Avis d'imposition",
  OTHER: "Autre justificatif officiel",
};
