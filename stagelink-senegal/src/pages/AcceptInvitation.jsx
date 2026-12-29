import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";
import * as companyService from "../services/companyService";
import { formatApiError } from "../utils/formatApiError";

export default function AcceptInvitation() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const accept = async () => {
    setLoading(true);
    setError("");
    try {
      await companyService.acceptInvitation(token);
      await refreshProfile();
      navigate("/dashboard/entreprise", { replace: true });
    } catch (err) {
      setError(formatApiError(err, "Impossible d'accepter l'invitation"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-4 py-16 text-center">
      <h1 className="font-display text-2xl font-semibold text-ink-900">Rejoindre une équipe</h1>
      <p className="max-w-md text-sm text-ink-500">Vous êtes connecté avec {user?.email}. L'invitation doit correspondre à cette adresse.</p>
      {error && <p className="text-sm text-danger-500">{error}</p>}
      <Button onClick={accept} loading={loading}>Accepter l'invitation</Button>
    </div>
  );
}
