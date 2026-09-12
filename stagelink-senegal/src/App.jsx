import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import StudentDashboardLayout from "./layouts/StudentDashboardLayout";
import CompanyDashboardLayout from "./layouts/CompanyDashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";

import Landing from "./pages/Landing";
import JobSearch from "./pages/JobSearch";
import JobDetail from "./pages/JobDetail";
import Companies from "./pages/Companies";
import CompanyDetail from "./pages/CompanyDetail";
import HowItWorksPage from "./pages/HowItWorksPage";
import About from "./pages/About";
import PublicStudentProfile from "./pages/PublicStudentProfile";
import Recommendations from "./pages/Recommendations";
import SpontaneousRequestForm from "./pages/SpontaneousRequestForm";
import ApplicationDetail from "./pages/ApplicationDetail";
import NotFound from "./pages/NotFound";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import StudentOverview from "./pages/dashboard-student/StudentOverview";
import StudentProfile from "./pages/dashboard-student/StudentProfile";
import StudentApplications from "./pages/dashboard-student/StudentApplications";
import StudentFavorites from "./pages/dashboard-student/StudentFavorites";
import StudentMessages from "./pages/dashboard-student/StudentMessages";
import StudentSettings from "./pages/dashboard-student/StudentSettings";

import CompanyOverview from "./pages/dashboard-company/CompanyOverview";
import CompanyProfileEdit from "./pages/dashboard-company/CompanyProfileEdit";
import CompanyListings from "./pages/dashboard-company/CompanyListings";
import PostJob from "./pages/dashboard-company/PostJob";
import CompanyApplications from "./pages/dashboard-company/CompanyApplications";
import CompanyCandidates from "./pages/dashboard-company/CompanyCandidates";
import CompanyMatchingCandidates from "./pages/dashboard-company/CompanyMatchingCandidates";
import CompanyMessages from "./pages/dashboard-company/CompanyMessages";
import CompanyTeam from "./pages/dashboard-company/CompanyTeam";
import CompanyVerification from "./pages/dashboard-company/CompanyVerification";
import CompanySettings from "./pages/dashboard-company/CompanySettings";
import AdminOverview from "./pages/dashboard-admin/AdminOverview";
import AdminDashboardLayout from "./layouts/AdminDashboardLayout";
import AdminUsers from "./pages/dashboard-admin/AdminUsers";
import AdminStudents from "./pages/dashboard-admin/AdminStudents";
import AdminCompanies from "./pages/dashboard-admin/AdminCompanies";
import AdminVerifications from "./pages/dashboard-admin/AdminVerifications";
import AdminInternships from "./pages/dashboard-admin/AdminInternships";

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
        <Route path="/inscription" element={<Register />} />

        {/* Recommendations page uses the public site chrome (navbar/footer)
            but still requires an authenticated STUDENT. */}
        <Route element={<ProtectedRoute />}>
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
            <Route path="candidatures" element={<StudentApplications />} />
            <Route path="favoris" element={<StudentFavorites />} />
            <Route path="messages" element={<StudentMessages />} />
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
            <Route path="offres/:id/candidats-recommandes" element={<CompanyMatchingCandidates />} />
            <Route path="messages" element={<CompanyMessages />} />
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
            <Route path="verifications" element={<AdminVerifications />} />
            <Route path="statistiques" element={<AdminOverview />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
