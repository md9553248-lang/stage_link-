import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronLeft, ExternalLink } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import MatchScore from "../../components/MatchScore";
import Button from "../../components/Button";
import { Spinner } from "../../components/Loading";
import * as internshipService from "../../services/internshipService";

export default function CompanyMatchingCandidates() {
  const { id } = useParams();
  const [internship, setInternship] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [status, setStatus] = useState("loading");

  const fetchData = () => {
    setStatus("loading");
    Promise.all([internshipService.getById(id), internshipService.getMatchingCandidates(id)])
      .then(([job, ranked]) => {
        setInternship(job);
        setCandidates(ranked);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(fetchData, [id]);

  return (
    <div>
      <Link to="/dashboard/entreprise/offres" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-primary-700">
        <ChevronLeft size={15} /> Retour à mes offres
      </Link>

      <h2 className="font-display text-xl font-semibold text-ink-900">🎯 Candidats recommandés</h2>
      <p className="mt-1 text-sm text-ink-500">
        {internship ? `Pour l'offre "${internship.title}"` : "Chargement…"}
      </p>

      {status === "loading" && <div className="mt-10 flex justify-center"><Spinner size={26} /></div>}

      {status === "error" && (
        <div className="mt-6"><ErrorState title="Impossible de charger les candidats" onRetry={fetchData} /></div>
      )}

      {status === "success" && candidates.length === 0 && (
        <div className="mt-6"><EmptyState title="Aucun candidat trouvé pour le moment" /></div>
      )}

      {status === "success" && candidates.length > 0 && (
        <div className="mt-6 flex flex-col gap-4">
          {candidates.map((c) => (
            <div key={c.student.id} className="flex flex-col gap-4 rounded-card border border-mist-200 bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-700 font-display text-base font-semibold text-white">
                  {(c.student.firstName?.[0] || "") + (c.student.lastName?.[0] || "")}
                </span>
                <div>
                  <p className="font-medium text-ink-900">{c.student.firstName} {c.student.lastName}</p>
                  <p className="text-sm text-ink-500">{c.student.program || c.student.school || "—"}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {(c.student.skills || []).slice(0, 4).map((s) => (
                      <span key={s.id} className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-ink-700">{s.name}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <MatchScore score={c.score} />
                <Button as="a" href={`/etudiants/${c.student.id}`} target="_blank" rel="noreferrer" variant="secondary" size="sm" icon={ExternalLink}>
                  Voir le profil
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
