import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Spinner } from "./Loading";

export default function RoleRoute({ allow = [] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner size={28} />
      </div>
    );
  }

  if (!user) return <Navigate to="/connexion" replace />;

  if (!allow.includes(user.role)) {
    // Logged in, but wrong role (e.g. a student hitting /dashboard/entreprise).
    const fallback = user.role === "COMPANY" ? "/dashboard/entreprise" : user.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/etudiant";
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
