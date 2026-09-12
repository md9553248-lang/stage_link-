export const candidates = [
  {
    id: "cand-1",
    name: "Aïssatou Ba",
    school: "ESP Dakar",
    program: "Master 1 Génie Logiciel",
    skills: ["React", "Node.js", "MongoDB"],
    region: "Dakar",
  },
  {
    id: "cand-2",
    name: "Moussa Fall",
    school: "UCAD",
    program: "Licence 3 Réseaux & Télécoms",
    skills: ["Linux", "Cisco", "TCP/IP"],
    region: "Dakar",
  },
  {
    id: "cand-3",
    name: "Fatou Sow",
    school: "Institut Supérieur de Management",
    program: "Licence 2 Marketing",
    skills: ["Réseaux sociaux", "Canva", "Analytics"],
    region: "Thiès",
  },
  {
    id: "cand-4",
    name: "Ibrahima Ndiaye",
    school: "Université Gaston Berger",
    program: "Master 1 Finance",
    skills: ["Excel", "Comptabilité", "SYSCOHADA"],
    region: "Saint-Louis",
  },
  {
    id: "cand-5",
    name: "Mouhamed Diop",
    school: "Université Cheikh Anta Diop",
    program: "Licence 2 Systèmes, Réseaux & Télécoms",
    skills: ["JavaScript", "React", "Git"],
    region: "Dakar",
  },
  {
    id: "cand-6",
    name: "Awa Ndoye",
    school: "ESMT Dakar",
    program: "Licence 3 Design UI/UX",
    skills: ["Figma", "Design system"],
    region: "Dakar",
  },
  {
    id: "cand-7",
    name: "Cheikh Sy",
    school: "UCAD",
    program: "Master 1 Informatique",
    skills: ["JavaScript", "Node.js", "Docker"],
    region: "Dakar",
  },
];

export const companyApplications = [
  { id: "capp-1", jobId: "job-1", candidateId: "cand-5", date: "2026-08-10", status: "interview", compatibility: 87 },
  { id: "capp-2", jobId: "job-1", candidateId: "cand-1", date: "2026-08-11", status: "pending", compatibility: 74 },
  { id: "capp-3", jobId: "job-7", candidateId: "cand-6", date: "2026-08-02", status: "accepted", compatibility: 91 },
  { id: "capp-4", jobId: "job-8", candidateId: "cand-7", date: "2026-08-05", status: "pending", compatibility: 82 },
  { id: "capp-5", jobId: "job-1", candidateId: "cand-2", date: "2026-08-06", status: "rejected", compatibility: 45 },
];

export const companyStats = {
  activeListings: 8,
  applicationsReceived: 124,
  candidatesSelected: 15,
  internshipsOngoing: 6,
};
