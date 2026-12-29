import { Navigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Adresse courte utilisée dans les e-mails : renvoie vers le bon espace.
export default function MessageRedirect() {
  const { applicationId } = useParams();
  const { user } = useAuth();
  const space = user.role === "STUDENT" ? "etudiant" : "entreprise";
  return <Navigate to={`/dashboard/${space}/messages/${applicationId}`} replace />;
}
