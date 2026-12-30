const sequelize = require("../config/database");
const User = require("./User");
const StudentProfile = require("./StudentProfile");
const CompanyProfile = require("./CompanyProfile");
const Internship = require("./Internship");
const Application = require("./Application");
const Favorite = require("./Favorite");
const Notification = require("./Notification");
const Education = require("./Education");
const Experience = require("./Experience");
const Project = require("./Project");
const Certification = require("./Certification");
const StudentSkill = require("./StudentSkill");
const StudentLanguage = require("./StudentLanguage");
const InternshipPreference = require("./InternshipPreference");
const ApplicationStatusHistory = require("./ApplicationStatusHistory");
const ApplicationNote = require("./ApplicationNote");
const InternshipCertificate = require("./InternshipCertificate");
const InterviewQuestion = require("./InterviewQuestion");
const InterviewPracticeSession = require("./InterviewPracticeSession");
const InterviewPracticeAnswer = require("./InterviewPracticeAnswer");
// Phase 10 — multi-domain catalogue models
const Domain = require("./Domain");
const Specialization = require("./Specialization");
const Skill = require("./Skill");
const AccountToken = require("./AccountToken");
const Message = require("./Message");
const CvSetting = require("./CvSetting");

StudentProfile.hasOne(CvSetting, { foreignKey: "studentId", onDelete: "CASCADE" });

Application.hasMany(Message, { foreignKey: "applicationId", as: "messages", onDelete: "CASCADE" });
Message.belongsTo(Application, { foreignKey: "applicationId", as: "application" });
Message.belongsTo(User, { foreignKey: "senderUserId", as: "sender", onDelete: "SET NULL" });

User.hasMany(AccountToken, { foreignKey: "userId", onDelete: "CASCADE" });

// User → StudentProfile (1:1)
User.hasOne(StudentProfile, { foreignKey: "userId", as: "studentProfile", onDelete: "CASCADE" });
StudentProfile.belongsTo(User, { foreignKey: "userId", as: "user" });

// User → CompanyProfile (1:1)
User.hasOne(CompanyProfile, { foreignKey: "userId", as: "companyProfile", onDelete: "CASCADE" });
CompanyProfile.belongsTo(User, { foreignKey: "userId", as: "user" });

// CompanyProfile → Internships (1:N)
CompanyProfile.hasMany(Internship, { foreignKey: "companyId", as: "internships", onDelete: "CASCADE" });
Internship.belongsTo(CompanyProfile, { foreignKey: "companyId", as: "company" });

// StudentProfile → Applications (1:N)
StudentProfile.hasMany(Application, { foreignKey: "studentId", as: "applications", onDelete: "CASCADE" });
Application.belongsTo(StudentProfile, { foreignKey: "studentId", as: "student" });

// Internship → Applications (1:N) — nullable for spontaneous requests,
// which is why Application also has a direct companyId (below) instead
// of only being reachable through an internship.
Internship.hasMany(Application, { foreignKey: "internshipId", as: "applications", onDelete: "CASCADE" });
Application.belongsTo(Internship, { foreignKey: "internshipId", as: "internship" });

// CompanyProfile → Applications (1:N) — the direct link every application
// (offer-based or spontaneous) always has, regardless of whether an
// Internship record exists.
CompanyProfile.hasMany(Application, { foreignKey: "companyId", as: "receivedApplications", onDelete: "CASCADE" });
Application.belongsTo(CompanyProfile, { foreignKey: "companyId", as: "company" });

// Application → ApplicationStatusHistory (1:N) — append-only timeline.
Application.hasMany(ApplicationStatusHistory, { foreignKey: "applicationId", as: "statusHistory", onDelete: "CASCADE" });
ApplicationStatusHistory.belongsTo(Application, { foreignKey: "applicationId", as: "application" });
ApplicationStatusHistory.belongsTo(User, { foreignKey: "changedByUserId", as: "changedBy" });
Application.hasMany(ApplicationNote, { foreignKey: "applicationId", as: "internalNotes", onDelete: "CASCADE" });
ApplicationNote.belongsTo(Application, { foreignKey: "applicationId", as: "application" });
ApplicationNote.belongsTo(User, { foreignKey: "authorUserId", as: "author", onDelete: "SET NULL" });

// Certificate snapshots must remain verifiable if their source records are removed.
InternshipCertificate.belongsTo(User, { foreignKey: "issuerUserId", as: "issuer", onDelete: "SET NULL" });
InternshipCertificate.belongsTo(User, { foreignKey: "revokedByUserId", as: "revokedBy", onDelete: "SET NULL" });

Domain.hasMany(InterviewQuestion, { foreignKey: "domainId", as: "interviewQuestions", onDelete: "SET NULL" });
InterviewQuestion.belongsTo(Domain, { foreignKey: "domainId", as: "domain", onDelete: "SET NULL" });
StudentProfile.hasMany(InterviewPracticeSession, { foreignKey: "studentId", as: "interviewPracticeSessions", onDelete: "CASCADE" });
InterviewPracticeSession.belongsTo(StudentProfile, { foreignKey: "studentId", as: "student" });
Domain.hasMany(InterviewPracticeSession, { foreignKey: "domainId", as: "interviewPracticeSessions", onDelete: "SET NULL" });
InterviewPracticeSession.belongsTo(Domain, { foreignKey: "domainId", as: "domain", onDelete: "SET NULL" });
InterviewPracticeSession.hasMany(InterviewPracticeAnswer, { foreignKey: "sessionId", as: "answers", onDelete: "CASCADE" });
InterviewPracticeAnswer.belongsTo(InterviewPracticeSession, { foreignKey: "sessionId", as: "session" });
InterviewQuestion.hasMany(InterviewPracticeAnswer, { foreignKey: "questionId", as: "practiceAnswers", onDelete: "SET NULL" });
InterviewPracticeAnswer.belongsTo(InterviewQuestion, { foreignKey: "questionId", as: "question", onDelete: "SET NULL" });

// StudentProfile → Favorites (1:N)
StudentProfile.hasMany(Favorite, { foreignKey: "studentId", as: "favorites", onDelete: "CASCADE" });
Favorite.belongsTo(StudentProfile, { foreignKey: "studentId", as: "student" });

// Internship → Favorites (1:N)
Internship.hasMany(Favorite, { foreignKey: "internshipId", as: "favoritedBy", onDelete: "CASCADE" });
Favorite.belongsTo(Internship, { foreignKey: "internshipId", as: "internship" });

// User → Notifications (1:N) — both students and companies receive
// notifications, so this hangs off the shared User rather than either
// profile table.
User.hasMany(Notification, { foreignKey: "userId", as: "notifications", onDelete: "CASCADE" });
Notification.belongsTo(User, { foreignKey: "userId", as: "user" });

// StudentProfile → professional profile sub-resources (all 1:N except
// InternshipPreference which is 1:1 — one preference set per student).
StudentProfile.hasMany(Education, { foreignKey: "studentId", as: "educations", onDelete: "CASCADE" });
Education.belongsTo(StudentProfile, { foreignKey: "studentId", as: "student" });

StudentProfile.hasMany(Experience, { foreignKey: "studentId", as: "experiences", onDelete: "CASCADE" });
Experience.belongsTo(StudentProfile, { foreignKey: "studentId", as: "student" });

StudentProfile.hasMany(Project, { foreignKey: "studentId", as: "projects", onDelete: "CASCADE" });
Project.belongsTo(StudentProfile, { foreignKey: "studentId", as: "student" });

StudentProfile.hasMany(Certification, { foreignKey: "studentId", as: "certifications", onDelete: "CASCADE" });
Certification.belongsTo(StudentProfile, { foreignKey: "studentId", as: "student" });

StudentProfile.hasMany(StudentSkill, { foreignKey: "studentId", as: "skills", onDelete: "CASCADE" });
StudentSkill.belongsTo(StudentProfile, { foreignKey: "studentId", as: "student" });

StudentProfile.hasMany(StudentLanguage, { foreignKey: "studentId", as: "languages", onDelete: "CASCADE" });
StudentLanguage.belongsTo(StudentProfile, { foreignKey: "studentId", as: "student" });

StudentProfile.hasOne(InternshipPreference, { foreignKey: "studentId", as: "preferences", onDelete: "CASCADE" });
InternshipPreference.belongsTo(StudentProfile, { foreignKey: "studentId", as: "student" });

// Phase 10 — Domain → Specializations (1:N)
Domain.hasMany(Specialization, { foreignKey: "domainId", as: "specializations", onDelete: "CASCADE" });
Specialization.belongsTo(Domain, { foreignKey: "domainId", as: "domain" });

// Phase 10 — StudentProfile → Domain/Specialization (soft references, nullable)
StudentProfile.belongsTo(Domain, { foreignKey: "domainId", as: "domain" });
StudentProfile.belongsTo(Specialization, { foreignKey: "specializationId", as: "specialization" });

// Phase 11 — Espace Entreprise & Vérification
const CompanyLocation = require("./CompanyLocation");
const CompanyDomain = require("./CompanyDomain");
const CompanyMember = require("./CompanyMember");
const CompanyInvitation = require("./CompanyInvitation");
const CompanyVerificationRequest = require("./CompanyVerificationRequest");
const CompanyVerificationDocument = require("./CompanyVerificationDocument");

// CompanyProfile ↔ CompanyLocation (1:N)
CompanyProfile.hasMany(CompanyLocation, { foreignKey: "companyId", as: "locations", onDelete: "CASCADE" });
CompanyLocation.belongsTo(CompanyProfile, { foreignKey: "companyId", as: "company" });

// CompanyProfile ↔ Domain (N:N via CompanyDomain)
CompanyProfile.belongsToMany(Domain, { through: CompanyDomain, foreignKey: "companyId", otherKey: "domainId", as: "domains" });
Domain.belongsToMany(CompanyProfile, { through: CompanyDomain, foreignKey: "domainId", otherKey: "companyId", as: "companies" });
CompanyProfile.hasMany(CompanyDomain, { foreignKey: "companyId", as: "companyDomains", onDelete: "CASCADE" });

// CompanyProfile ↔ CompanyMember (1:N)
CompanyProfile.hasMany(CompanyMember, { foreignKey: "companyId", as: "members", onDelete: "CASCADE" });
CompanyMember.belongsTo(CompanyProfile, { foreignKey: "companyId", as: "company" });
CompanyMember.belongsTo(User, { foreignKey: "userId", as: "user" });

// CompanyProfile ↔ CompanyInvitation (1:N)
CompanyProfile.hasMany(CompanyInvitation, { foreignKey: "companyId", as: "invitations", onDelete: "CASCADE" });
CompanyInvitation.belongsTo(CompanyProfile, { foreignKey: "companyId", as: "company" });

// CompanyProfile ↔ CompanyVerificationRequest (1:N)
CompanyProfile.hasMany(CompanyVerificationRequest, { foreignKey: "companyId", as: "verificationRequests", onDelete: "CASCADE" });
CompanyVerificationRequest.belongsTo(CompanyProfile, { foreignKey: "companyId", as: "company" });

// CompanyProfile & VerificationRequest ↔ CompanyVerificationDocument (1:N)
CompanyProfile.hasMany(CompanyVerificationDocument, { foreignKey: "companyId", as: "verificationDocuments", onDelete: "CASCADE" });
CompanyVerificationDocument.belongsTo(CompanyProfile, { foreignKey: "companyId", as: "company" });
CompanyVerificationRequest.hasMany(CompanyVerificationDocument, { foreignKey: "verificationRequestId", as: "documents", onDelete: "CASCADE" });
CompanyVerificationDocument.belongsTo(CompanyVerificationRequest, { foreignKey: "verificationRequestId", as: "request" });

module.exports = {
  sequelize,
  User,
  StudentProfile,
  CompanyProfile,
  Internship,
  Application,
  Favorite,
  Notification,
  Education,
  Experience,
  Project,
  Certification,
  StudentSkill,
  StudentLanguage,
  InternshipPreference,
  ApplicationStatusHistory,
  ApplicationNote,
  InternshipCertificate,
  InterviewQuestion,
  InterviewPracticeSession,
  InterviewPracticeAnswer,
  // Phase 10
  Domain,
  Specialization,
  Skill,
  AccountToken,
  Message,
  CvSetting,
  // Phase 11
  CompanyLocation,
  CompanyDomain,
  CompanyMember,
  CompanyInvitation,
  CompanyVerificationRequest,
  CompanyVerificationDocument,
};
