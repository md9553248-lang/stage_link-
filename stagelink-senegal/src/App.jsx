import { lazy } from "react";
import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import StudentDashboardLayout from "./layouts/StudentDashboardLayout";
import CompanyDashboardLayout from "./layouts/CompanyDashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";

import Landing from "./pages/Landing";

import AdminDashboardLayout from "./layouts/AdminDashboardLayout";

// Chaque page est téléchargée seulement quand on l'ouvre.
const JobSearch = lazy(() => import("./pages/JobSearch"));
const JobDetail = lazy(() => import("./pages/JobDetail"));
const Companies = lazy(() => import("./pages/Companies"));
const CompanyDetail = lazy(() => import("./pages/CompanyDetail"));
const HowItWorksPage = lazy(() => import("./pages/HowItWorksPage"));
const About = lazy(() => import("./pages/About"));
const PublicStudentProfile = lazy(() => import("./pages/PublicStudentProfile"));
const Recommendations = lazy(() => import("./pages/Recommendations"));
const SpontaneousRequestForm = lazy(() => import("./pages/SpontaneousRequestForm"));
const ApplicationDetail = lazy(() => import("./pages/ApplicationDetail"));
const CertificateVerification = lazy(() => import("./pages/CertificateVerification"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AcceptInvitation = lazy(() => import("./pages/AcceptInvitation"));
const Login = lazy(() => import("./pages/auth/Login"));
const Register = lazy(() => import("./pages/auth/Register"));
const StudentOverview = lazy(() => import("./pages/dashboard-student/StudentOverview"));
const StudentProfile = lazy(() => import("./pages/dashboard-student/StudentProfile"));
const StudentApplications = lazy(() => import("./pages/dashboard-student/StudentApplications"));
const StudentFavorites = lazy(() => import("./pages/dashboard-student/StudentFavorites"));
const StudentSettings = lazy(() => import("./pages/dashboard-student/StudentSettings"));
const InterviewPrep = lazy(() => import("./pages/dashboard-student/InterviewPrep"));
const InterviewPracticeSession = lazy(() => import("./pages/dashboard-student/InterviewPracticeSession"));
const CompanyOverview = lazy(() => import("./pages/dashboard-company/CompanyOverview"));
const CompanyProfileEdit = lazy(() => import("./pages/dashboard-company/CompanyProfileEdit"));
const CompanyListings = lazy(() => import("./pages/dashboard-company/CompanyListings"));
const PostJob = lazy(() => import("./pages/dashboard-company/PostJob"));
const CompanyApplications = lazy(() => import("./pages/dashboard-company/CompanyApplications"));
const CompanyCandidates = lazy(() => import("./pages/dashboard-company/CompanyCandidates"));
const CompanyMatchingCandidates = lazy(() => import("./pages/dashboard-company/CompanyMatchingCandidates"));
const CompanyTeam = lazy(() => import("./pages/dashboard-company/CompanyTeam"));
const CompanyVerification = lazy(() => import("./pages/dashboard-company/CompanyVerification"));
const CompanySettings = lazy(() => import("./pages/dashboard-company/CompanySettings"));
const AdminOverview = lazy(() => import("./pages/dashboard-admin/AdminOverview"));
const AdminUsers = lazy(() => import("./pages/dashboard-admin/AdminUsers"));
const AdminStudents = lazy(() => import("./pages/dashboard-admin/AdminStudents"));
const AdminCompanies = lazy(() => import("./pages/dashboard-admin/AdminCompanies"));
const AdminVerifications = lazy(() => import("./pages/dashboard-admin/AdminVerifications"));
const AdminInternships = lazy(() => import("./pages/dashboard-admin/AdminInternships"));
const AdminInterviewQuestions = lazy(() => import("./pages/dashboard-admin/AdminInterviewQuestions"));
const ForgotPassword = lazy(() =>
  import("./pages/auth/AccountPages").then((m) => ({ default: m.ForgotPassword })),
);
const ResetPassword = lazy(() =>
  import("./pages/auth/AccountPages").then((m) => ({ default: m.ResetPassword })),
);
const VerifyEmail = lazy(() => import("./pages/auth/AccountPages").then((m) => ({ default: m.VerifyEmail })));

const Messages = lazy(() => import("./pages/Messages"));
const MessageRedirect = lazy(() => import("./pages/MessageRedirect"));

const CvBuilder = lazy(() => import("./pages/dashboard-student/CvBuilder"));

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/stages" element={<JobSearch />} />
        <Route path="/stages/:id" element={<JobDetail />} />
        <Route path="/entreprises" element={<Companies />} />
        <Route path="/entreprises/:id" element={<CompanyDetail />} />
        <Route path="/comment-ca-marche" element={<HowItWorksPage />} />
        <Route path="/a-propos" element={<About />} />
        <Route path="/etudiants/:id" element={<PublicStudentProfile />} />
        <Route path="/connexion" element={<Login />} />
        <Route path="/inscription" element={<Register key="etudiant" accountType="etudiant" />} />
        <Route path="/inscription/entreprise" element={<Register key="entreprise" accountType="entreprise" />} />
        <Route path="/mot-de-passe-oublie" element={<ForgotPassword />} />
        <Route path="/reinitialiser/:token" element={<ResetPassword />} />
        <Route path="/verifier-email/:token" element={<VerifyEmail />} />
        <Route path="/verifier-attestation/:publicId" element={<CertificateVerification />} />

        {/* Recommendations page uses the public site chrome (navbar/footer)
            but still requires an authenticated STUDENT. */}
        <Route element={<ProtectedRoute />}>
          <Route path="/invitation/:token" element={<AcceptInvitation />} />
          <Route element={<RoleRoute allow={["STUDENT", "COMPANY"]} />}>
            <Route path="/messages/:applicationId" element={<MessageRedirect />} />
          </Route>
          <Route element={<RoleRoute allow={["STUDENT"]} />}>
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/entreprises/:id/demande-stage" element={<SpontaneousRequestForm />} />
          </Route>

          {/* Application detail is shared by both roles — the page itself
              adapts its actions based on who is viewing, and the backend
              enforces that a student only sees their own applications and
              a company only sees applications sent to it. */}
          <Route element={<RoleRoute allow={["STUDENT", "COMPANY", "ADMIN"]} />}>
            <Route path="/applications/:id" element={<ApplicationDetail />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Student dashboard — requires authentication AND the STUDENT role */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allow={["STUDENT"]} />}>
          <Route path="/dashboard/etudiant" element={<StudentDashboardLayout />}>
            <Route index element={<StudentOverview />} />
            <Route path="profil" element={<StudentProfile />} />
            <Route path="cv" element={<CvBuilder />} />
            <Route path="candidatures" element={<StudentApplications />} />
            <Route path="favoris" element={<StudentFavorites />} />
            <Route path="messages/:applicationId?" element={<Messages />} />
            <Route path="preparation-entretiens" element={<InterviewPrep />} />
            <Route path="preparation-entretiens/session/:sessionId" element={<InterviewPracticeSession />} />
            <Route path="parametres" element={<StudentSettings />} />
          </Route>
        </Route>

        {/* Company dashboard — requires authentication AND the COMPANY role */}
        <Route element={<RoleRoute allow={["COMPANY"]} />}>
          <Route path="/dashboard/entreprise" element={<CompanyDashboardLayout />}>
            <Route index element={<CompanyOverview />} />
            <Route path="entreprise" element={<CompanyProfileEdit />} />
            <Route path="offres" element={<CompanyListings />} />
            <Route path="publier" element={<PostJob />} />
            <Route path="offres/:id/modifier" element={<PostJob />} />
            <Route path="candidatures" element={<CompanyApplications />} />
            <Route path="candidats" element={<CompanyCandidates />} />
            <Route path="messages/:applicationId?" element={<Messages />} />
            <Route path="offres/:id/candidats-recommandes" element={<CompanyMatchingCandidates />} />
            <Route path="equipe" element={<CompanyTeam />} />
            <Route path="verification" element={<CompanyVerification />} />
            <Route path="parametres" element={<CompanySettings />} />
          </Route>
        </Route>

        <Route element={<RoleRoute allow={["ADMIN"]} />}>
          <Route path="/dashboard/admin" element={<AdminDashboardLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="utilisateurs" element={<AdminUsers />} />
            <Route path="etudiants" element={<AdminStudents />} />
            <Route path="entreprises" element={<AdminCompanies />} />
            <Route path="offres" element={<AdminInternships />} />
            <Route path="questions-entretien" element={<AdminInterviewQuestions />} />
            <Route path="verifications" element={<AdminVerifications />} />
            <Route path="statistiques" element={<AdminOverview />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
