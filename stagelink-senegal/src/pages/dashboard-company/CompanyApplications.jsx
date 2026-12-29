import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Inbox, Check, X, User } from "lucide-react";
import StatusBadge from "../../components/StatusBadge";
import Badge from "../../components/Badge";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import Modal from "../../components/Modal";
import Button from "../../components/Button";
import Toast from "../../components/Toast";
import Pagination from "../../components/Pagination";
import { Select } from "../../components/Input";
import { PageSkeleton } from "../../components/Loading";
import { formatDate } from "../../utils/format";
import { APPLICATION_STATUSES, APPLICATION_TYPE_LABELS, REJECTION_REASONS } from "../../data/constants";
import { useToast } from "../../hooks/useToast";
import * as applicationService from "../../services/applicationService";
import { formatApiError } from "../../utils/formatApiError";

const PAGE_SIZE = 10;

export default function CompanyApplications() {
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({ pages: 0, total: 0 });
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [status, setStatus] = useState("loading");
  const [confirm, setConfirm] = useState(null); // { app, action: "accept" | "reject" }
  const [rejectReason, setRejectReason] = useState("");
  const [acting, setActing] = useState(false);
  const { toast, showToast, clearToast } = useToast();

  const fetchApplications = () => {
    setStatus("loading");
    applicationService
      .list({
        type: typeFilter === "all" ? undefined : typeFilter,
        status: statusFilter === "all" ? undefined : statusFilter,
        page,
        limit: PAGE_SIZE,
      })
      .then((res) => {
        setApplications(res.data);
        setPagination(res.pagination);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(fetchApplications, [typeFilter, statusFilter, page]);

  const runConfirm = async () => {
    if (!confirm) return;
    setActing(true);
    try {
      if (confirm.action === "accept") await applicationService.accept(confirm.app.id);
      else await applicationService.reject(confirm.app.id, rejectReason || undefined);
      showToast(confirm.action === "accept" ? "Demande acceptée." : "Demande refusée.");
      setConfirm(null);
      setRejectReason("");
      fetchApplications();
    } catch (err) {
      showToast(formatApiError(err, "Impossible de mettre à jour cette candidature."), "error");
    } finally {
      setActing(false);
    }
  };

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-ink-900">Candidatures reçues</h2>
      <p className="mt-1 text-sm text-ink-500">Examinez et répondez aux candidatures et demandes de stage.</p>

      <div className="mt-5 flex flex-wrap gap-2">
        <FilterChip active={typeFilter === "all"} onClick={() => { setTypeFilter("all"); setPage(1); }}>Tous les types</FilterChip>
        <FilterChip active={typeFilter === "JOB_OFFER"} onClick={() => { setTypeFilter("JOB_OFFER"); setPage(1); }}>Sur une offre</FilterChip>
        <FilterChip active={typeFilter === "SPONTANEOUS_REQUEST"} onClick={() => { setTypeFilter("SPONTANEOUS_REQUEST"); setPage(1); }}>Spontanées</FilterChip>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <FilterChip active={statusFilter === "all"} onClick={() => { setStatusFilter("all"); setPage(1); }}>Tous les statuts</FilterChip>
        {Object.entries(APPLICATION_STATUSES).map(([key, conf]) => (
          <FilterChip key={key} active={statusFilter === key} onClick={() => { setStatusFilter(key); setPage(1); }}>
            {conf.label}
          </FilterChip>
        ))}
      </div>

      {status === "loading" && (
        <PageSkeleton />
      )}

      {status === "error" && (
        <div className="mt-6"><ErrorState title="Impossible de charger les candidatures" onRetry={fetchApplications} /></div>
      )}

      {status === "success" && applications.length === 0 && (
        <div className="mt-6"><EmptyState icon={Inbox} title="Aucune candidature reçue" /></div>
      )}

      {status === "success" && applications.length > 0 && (
        <>
          <p className="mt-4 text-sm text-ink-500" aria-live="polite">
            {pagination.total} candidature{pagination.total > 1 ? "s" : ""}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            {applications.map((app) => {
              const isSpontaneous = app.type === "SPONTANEOUS_REQUEST";
              return (
                <div key={app.id} className="flex flex-col gap-4 rounded-card border border-mist-200 bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
                  <Link to={`/applications/${app.id}`} className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-ink-900">{app.student?.firstName} {app.student?.lastName}</p>
                      {isSpontaneous && <Badge tone="accent">📩 Spontanée</Badge>}
                      {app.matchScore != null && (
                        <span className="font-mono-tag text-xs font-medium text-primary-700">🎯 {app.matchScore}% compatible</span>
                      )}
                    </div>
                    <p className="text-sm text-ink-500">
                      {app.student?.program || "—"} · {isSpontaneous ? (app.desiredPosition || APPLICATION_TYPE_LABELS.SPONTANEOUS_REQUEST) : (app.internship?.title || "Offre supprimée")} · {formatDate(app.createdAt)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(app.student?.skills || []).slice(0, 5).map((s) => (
                        <span key={s.id} className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-ink-700">{s.name}</span>
                      ))}
                    </div>
                  </Link>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={app.status} />
                    <div className="flex gap-1">
                      <ActionButton as={Link} to={`/applications/${app.id}`} icon={User} label="Voir le profil" />
                      {app.status !== "ACCEPTED" && app.status !== "WITHDRAWN" && (
                        <ActionButton onClick={() => setConfirm({ app, action: "accept" })} icon={Check} label="Accepter" tone="success" />
                      )}
                      {app.status !== "REJECTED" && app.status !== "WITHDRAWN" && (
                        <ActionButton onClick={() => setConfirm({ app, action: "reject" })} icon={X} label="Refuser" tone="danger" />
                      )}
                    </div>
                  </div>
                </div>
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

      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm?.action === "accept" ? "Accepter cette demande ?" : "Refuser cette demande ?"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(null)}>Annuler</Button>
            <Button variant={confirm?.action === "accept" ? "primary" : "danger"} loading={acting} onClick={runConfirm}>
              Confirmer
            </Button>
          </>
        }
      >
        {confirm?.action === "accept" ? (
          <p>L'étudiant recevra une notification de votre acceptation.</p>
        ) : (
          <div className="flex flex-col gap-3">
            <p>L'étudiant recevra une notification de ce refus.</p>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink-900">Motif (facultatif)</span>
              <Select value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}>
                <option value="">Ne pas préciser</option>
                {REJECTION_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </Select>
            </label>
          </div>
        )}
      </Modal>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
        active ? "bg-primary-700 text-white" : "bg-white text-ink-700 border border-mist-200"
      }`}
    >
      {children}
    </button>
  );
}

function ActionButton({ onClick, icon: Icon, label, tone, as: As, to }) {
  const tones = {
    success: "hover:bg-primary-100 hover:text-primary-700",
    danger: "hover:bg-danger-100 hover:text-danger-500",
  };
  const className = `flex h-8 w-8 items-center justify-center rounded-full text-ink-500 ${tones[tone] || "hover:bg-mist"}`;
  if (As) {
    return (
      <As to={to} aria-label={label} title={label} className={className}>
        <Icon size={15} />
      </As>
    );
  }
  return (
    <button onClick={onClick} aria-label={label} title={label} className={className}>
      <Icon size={15} />
    </button>
  );
}
