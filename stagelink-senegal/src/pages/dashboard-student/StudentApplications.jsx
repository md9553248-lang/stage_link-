import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, MapPin, Calendar } from "lucide-react";
import StatusBadge from "../../components/StatusBadge";
import Badge from "../../components/Badge";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import Pagination from "../../components/Pagination";
import { Spinner } from "../../components/Loading";
import { formatDate } from "../../utils/format";
import { APPLICATION_STATUSES, APPLICATION_TYPE_LABELS } from "../../data/constants";
import * as applicationService from "../../services/applicationService";

const PAGE_SIZE = 10;

export default function StudentApplications() {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({ pages: 0, total: 0 });
  const [status, setStatus] = useState("loading");

  const fetchApplications = () => {
    setStatus("loading");
    applicationService
      .list({ status: filter === "all" ? undefined : filter, page, limit: PAGE_SIZE })
      .then((res) => {
        setApplications(res.data);
        setPagination(res.pagination);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(fetchApplications, [filter, page]);

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-ink-900">Mes candidatures</h2>
      <p className="mt-1 text-sm text-ink-500">Suivez l'état de vos candidatures et demandes de stage en temps réel.</p>

      <div className="mt-5 flex flex-wrap gap-2">
        <FilterChip active={filter === "all"} onClick={() => { setFilter("all"); setPage(1); }}>Toutes</FilterChip>
        {Object.entries(APPLICATION_STATUSES).map(([key, conf]) => (
          <FilterChip key={key} active={filter === key} onClick={() => { setFilter(key); setPage(1); }}>{conf.label}</FilterChip>
        ))}
      </div>

      {status === "loading" && (
        <div className="mt-10 flex justify-center"><Spinner size={26} /></div>
      )}

      {status === "error" && (
        <div className="mt-6"><ErrorState title="Impossible de charger vos candidatures" onRetry={fetchApplications} /></div>
      )}

      {status === "success" && applications.length === 0 && (
        <div className="mt-6"><EmptyState icon={FileText} title="Aucune candidature dans cette catégorie" /></div>
      )}

      {status === "success" && applications.length > 0 && (
        <>
          <div className="mt-6 flex flex-col gap-3">
            {applications.map((app) => {
              const isSpontaneous = app.type === "SPONTANEOUS_REQUEST";
              const title = isSpontaneous ? (app.desiredPosition || "Demande spontanée") : (app.internship?.title || "Offre supprimée");
              const company = app.company || app.internship?.company;
              const region = app.internship?.region || company?.location;

              return (
                <Link
                  key={app.id}
                  to={`/applications/${app.id}`}
                  className="flex flex-col gap-3 rounded-card border border-mist-200 bg-white p-5 shadow-soft transition-shadow hover:shadow-lift sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-700 text-sm font-semibold text-white">
                      {(company?.name || "?").slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-ink-900">{title}</p>
                        {isSpontaneous && <Badge tone="accent">📩 Spontanée</Badge>}
                      </div>
                      <p className="text-sm text-ink-500">{company?.name || "—"}</p>
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-300">
                        {region && <span className="flex items-center gap-1"><MapPin size={11} /> {region}</span>}
                        <span className="flex items-center gap-1"><Calendar size={11} /> {formatDate(app.createdAt)}</span>
                        {app.matchScore != null && <span className="font-mono-tag text-primary-700">🎯 {app.matchScore}%</span>}
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={app.status} />
                </Link>
              );
            })}
          </div>

          {pagination.pages > 1 && (
            <div className="mt-8">
              <Pagination page={page} totalPages={pagination.pages} onChange={setPage} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
        active ? "bg-primary-700 text-white" : "bg-white text-ink-700 border border-mist-200"
      }`}
    >
      {children}
    </button>
  );
}
