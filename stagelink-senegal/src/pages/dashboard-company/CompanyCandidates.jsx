import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Users } from "lucide-react";
import { Input } from "../../components/Input";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import { PageSkeleton } from "../../components/Loading";
import api from "../../services/api";

const PAGE_SIZE = 50;

export default function CompanyCandidates() {
  const [query, setQuery] = useState("");
  const [candidates, setCandidates] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [status, setStatus] = useState("loading");
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState("");

  const fetchData = () => {
    setStatus("loading");
    api
      .get("/applications", { params: { limit: PAGE_SIZE, page: 1 } })
      .then((res) => {
        setCandidates(uniqueStudents(res.data.data));
        setPage(res.data.pagination.page);
        setPages(res.data.pagination.pages);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  };
  useEffect(fetchData, []);

  const loadMore = async () => {
    if (loadingMore || page >= pages) return;
    setLoadingMore(true);
    setLoadMoreError("");
    try {
      const res = await api.get("/applications", { params: { limit: PAGE_SIZE, page: page + 1 } });
      setCandidates((current) => uniqueStudents([...current, ...res.data.data]));
      setPage(res.data.pagination.page);
      setPages(res.data.pagination.pages);
    } catch {
      setLoadMoreError("Impossible de charger les candidatures suivantes.");
    } finally {
      setLoadingMore(false);
    }
  };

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
        <PageSkeleton />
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
        <div className="mt-6">
          <EmptyState
            icon={Users}
            title={candidates.length ? "Aucun candidat chargé ne correspond à cette recherche" : "Aucun candidat trouvé"}
          />
        </div>
      )}

      {status === "success" && pages > page && (
        <div className="mt-6 flex flex-col items-center gap-2">
          {loadMoreError && <p className="text-sm text-danger-600" role="alert">{loadMoreError}</p>}
          <Button variant="secondary" loading={loadingMore} onClick={loadMore}>
            Charger les candidatures suivantes
          </Button>
        </div>
      )}
    </div>
  );
}

function uniqueStudents(applications) {
  const byStudent = new Map();
  applications
    .filter((application) => application.student && application.status !== "WITHDRAWN")
    .forEach((application) => byStudent.set(application.student.id, application.student));
  return [...byStudent.values()];
}
