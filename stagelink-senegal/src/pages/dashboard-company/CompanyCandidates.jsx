import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Users } from "lucide-react";
import { Input } from "../../components/Input";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
<<<<<<< HEAD
import { PageSkeleton } from "../../components/Loading";
=======
<<<<<<< HEAD
import { PageSkeleton } from "../../components/Loading";
=======
import { Spinner } from "../../components/Loading";
>>>>>>> f2f78fdb910351ecccfba3c7d1e8190f1b940470
>>>>>>> origin/main
import api from "../../services/api";

export default function CompanyCandidates() {
  const [query, setQuery] = useState("");
  const [candidates, setCandidates] = useState([]);
  const [status, setStatus] = useState("loading");

  const fetchData = () => {
    setStatus("loading");
    api
      .get("/applications", { params: { limit: 50 } })
      .then((res) => {
        const byStudent = new Map();
        res.data.data
          .filter((a) => a.student && a.status !== "WITHDRAWN")
          .forEach((a) => byStudent.set(a.student.id, a.student));
        setCandidates([...byStudent.values()]);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  };
  useEffect(fetchData, []);

  const q = query.toLowerCase();
  const filtered = candidates.filter(
    (c) =>
      `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
      (c.skills || []).some((s) => s.name.toLowerCase().includes(q))
  );

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-ink-900">Candidats</h2>
      <p className="mt-1 text-sm text-ink-500">Les étudiants qui ont postulé auprès de votre entreprise.</p>
      <div className="mt-5 max-w-md">
        <Input icon={Search} placeholder="Rechercher par nom ou compétence…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {status === "loading" ? (
<<<<<<< HEAD
        <PageSkeleton />
=======
<<<<<<< HEAD
        <PageSkeleton />
=======
        <div className="mt-10 flex justify-center"><Spinner size={28} /></div>
>>>>>>> f2f78fdb910351ecccfba3c7d1e8190f1b940470
>>>>>>> origin/main
      ) : status === "error" ? (
        <div className="mt-6"><ErrorState title="Impossible de charger les candidats" onRetry={fetchData} /></div>
      ) : filtered.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <Link key={c.id} to={`/etudiants/${c.id}`} className="rounded-card border border-mist-200 bg-white p-5 shadow-soft">
              <p className="font-medium text-ink-900">{c.firstName} {c.lastName}</p>
              <p className="text-sm text-ink-500">{c.program}</p>
              <p className="mt-1 text-xs text-ink-300">{[c.school, c.region].filter(Boolean).join(" · ")}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(c.skills || []).map((s) => (
                  <span key={s.id} className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-ink-700">{s.name}</span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-6"><EmptyState icon={Users} title="Aucun candidat trouvé" /></div>
      )}
    </div>
  );
}
