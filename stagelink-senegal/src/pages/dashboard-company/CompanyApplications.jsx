import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Inbox, Search, User } from "lucide-react";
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
import { APPLICATION_TYPE_LABELS, REJECTION_REASONS } from "../../data/constants";
import { useToast } from "../../hooks/useToast";
import * as applicationService from "../../services/applicationService";
import * as companyService from "../../services/companyService";
import * as internshipService from "../../services/internshipService";
import { formatApiError } from "../../utils/formatApiError";

const PAGE_SIZE = 50;
const STATUS_COLUMNS = [
  { key: "PENDING", label: "Nouvelle" },
  { key: "REVIEWING", label: "Étudiée" },
  { key: "PRESELECTED", label: "Présélectionnée" },
  { key: "INTERVIEW", label: "Entretien" },
  { key: "ACCEPTED", label: "Acceptée" },
  { key: "REJECTED", label: "Refusée" },
];

const WRITABLE_ROLES = ["OWNER", "ADMIN", "RECRUITER"];

export default function CompanyApplications() {
  const [applications, setApplications] = useState([]);
  const [internships, setInternships] = useState([]);
  const [companyRole, setCompanyRole] = useState(null);
  const [pagination, setPagination] = useState({ pages: 0, total: 0 });
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState("all");
  const [internshipId, setInternshipId] = useState("");
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [status, setStatus] = useState("loading");
  const [contextStatus, setContextStatus] = useState("loading");
  const [confirm, setConfirm] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [acting, setActing] = useState(false);
  const { toast, showToast, clearToast } = useToast();

  const canRecruit = WRITABLE_ROLES.includes(companyRole);

  const fetchContext = () => {
    setContextStatus("loading");
    Promise.all([companyService.getMyProfile(), internshipService.listMine()])
      .then(([company, offers]) => {
        setCompanyRole(company.companyRole);
        setInternships(offers);
        setContextStatus("success");
      })
      .catch(() => setContextStatus("error"));
  };

  const fetchApplications = () => {
    setStatus("loading");
    applicationService
      .list({
        type: typeFilter === "all" ? undefined : typeFilter,
        internshipId: internshipId || undefined,
        search: submittedSearch || undefined,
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

  useEffect(fetchContext, []);
  useEffect(fetchApplications, [typeFilter, internshipId, submittedSearch, page]);
  useEffect(() => {
    const timer = setTimeout(() => {
      setSubmittedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const runConfirm = async () => {
    if (!confirm) return;
    setActing(true);
    try {
      if (confirm.action === "ACCEPTED") await applicationService.accept(confirm.app.id);
      else await applicationService.reject(confirm.app.id, rejectReason || undefined);
      showToast(confirm.action === "ACCEPTED" ? "Candidature acceptée." : "Candidature refusée.");
      setConfirm(null);
      setRejectReason("");
      fetchApplications();
    } catch (err) {
      showToast(formatApiError(err, "Impossible de mettre à jour cette candidature."), "error");
    } finally {
      setActing(false);
    }
  };

  const changeStatus = async (app, nextStatus) => {
    if (nextStatus === app.status || !canRecruit) return;
    if (nextStatus === "ACCEPTED" || nextStatus === "REJECTED") {
      setConfirm({ app, action: nextStatus });
      return;
    }

    setActing(true);
    try {
      await applicationService.updateStatus(app.id, nextStatus);
      showToast("Statut de la candidature mis à jour.");
      fetchApplications();
    } catch (err) {
      showToast(formatApiError(err, "Impossible de mettre à jour cette candidature."), "error");
    } finally {
      setActing(false);
    }
  };

  if (contextStatus === "loading") return <PageSkeleton />;
  if (contextStatus === "error") {
    return <ErrorState title="Impossible de charger les droits et offres de l'entreprise" onRetry={fetchContext} />;
  }

  const activeApplications = applications.filter((app) => app.status !== "WITHDRAWN");
  const withdrawnApplications = applications.filter((app) => app.status === "WITHDRAWN");

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-ink-900">Candidatures reçues</h2>
      <p className="mt-1 text-sm text-ink-500">Examinez et répondez aux candidatures et demandes de stage.</p>

      <div className="mt-5 flex flex-wrap gap-2">
        <FilterChip active={typeFilter === "all"} onClick={() => { setTypeFilter("all"); setPage(1); }}>Tous les types</FilterChip>
        <FilterChip active={typeFilter === "JOB_OFFER"} onClick={() => { setTypeFilter("JOB_OFFER"); setPage(1); }}>Sur une offre</FilterChip>
        <FilterChip active={typeFilter === "SPONTANEOUS_REQUEST"} onClick={() => { setTypeFilter("SPONTANEOUS_REQUEST"); setPage(1); }}>Spontanées</FilterChip>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="relative block">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher un nom ou une compétence"
            aria-label="Rechercher une candidature par nom ou compétence"
            className="w-full rounded-xl border border-mist-200 bg-white py-2.5 pl-9 pr-3 text-sm text-ink-900 outline-none focus:border-primary-500"
          />
        </label>
        <Select
          aria-label="Filtrer par offre"
          value={internshipId}
          onChange={(event) => { setInternshipId(event.target.value); setPage(1); }}
        >
          <option value="">Toutes les offres</option>
          {internships.map((internship) => (
            <option key={internship.id} value={internship.id}>{internship.title}</option>
          ))}
        </Select>
      </div>

      {status === "loading" && <PageSkeleton />}
      {status === "error" && (
        <div className="mt-6"><ErrorState title="Impossible de charger les candidatures" onRetry={fetchApplications} /></div>
      )}
      {status === "success" && pagination.total === 0 && (
        <div className="mt-6"><EmptyState icon={Inbox} title="Aucune candidature reçue" /></div>
      )}

      {status === "success" && pagination.total > 0 && (
        <>
          <p className="mt-4 text-sm text-ink-500" aria-live="polite">
            {pagination.total} candidature{pagination.total > 1 ? "s" : ""}
            {!canRecruit && " · Consultation uniquement"}
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            {STATUS_COLUMNS.map((column) => {
              const columnApps = activeApplications.filter((app) => app.status === column.key);
              return (
                <section key={column.key} aria-labelledby={`column-${column.key}`}>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 id={`column-${column.key}`} className="font-display text-sm font-semibold text-ink-800">{column.label}</h3>
                    <span className="rounded-full bg-mist px-2 py-0.5 text-xs text-ink-500">{columnApps.length}</span>
                  </div>
                  <div className="flex min-h-32 flex-col gap-3 rounded-card bg-mist/60 p-2">
                    {columnApps.map((app) => (
                      <ApplicationCard
                        key={app.id}
                        app={app}
                        canRecruit={canRecruit}
                        acting={acting}
                        onChangeStatus={changeStatus}
                      />
                    ))}
                    {columnApps.length === 0 && <p className="px-2 py-4 text-center text-xs text-ink-400">Aucune candidature</p>}
                  </div>
                </section>
              );
            })}
          </div>

          {withdrawnApplications.length > 0 && (
            <section className="mt-6">
              <h3 className="mb-3 text-sm font-semibold text-ink-600">Retirées par les étudiants</h3>
              <div className="flex flex-col gap-2">
                {withdrawnApplications.map((app) => (
                  <ApplicationCard key={app.id} app={app} canRecruit={false} acting={false} />
                ))}
              </div>
            </section>
          )}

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
        title={confirm?.action === "ACCEPTED" ? "Accepter cette candidature ?" : "Refuser cette candidature ?"}
        footer={(
          <>
            <Button variant="secondary" onClick={() => setConfirm(null)}>Annuler</Button>
            <Button variant={confirm?.action === "ACCEPTED" ? "primary" : "danger"} loading={acting} onClick={runConfirm}>
              Confirmer
            </Button>
          </>
        )}
      >
        {confirm?.action === "ACCEPTED" ? (
          <p>L'étudiant recevra une notification. Cette décision ne pourra pas être annulée.</p>
        ) : (
          <div className="flex flex-col gap-3">
            <p>L'étudiant recevra une notification. Ce refus ne pourra pas être annulé.</p>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink-900">Motif (facultatif)</span>
              <Select value={rejectReason} onChange={(event) => setRejectReason(event.target.value)}>
                <option value="">Ne pas préciser</option>
                {REJECTION_REASONS.map((reason) => <option key={reason} value={reason}>{reason}</option>)}
              </Select>
            </label>
          </div>
        )}
      </Modal>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}

function ApplicationCard({ app, canRecruit, acting, onChangeStatus }) {
  const isSpontaneous = app.type === "SPONTANEOUS_REQUEST";
  const isFinal = ["ACCEPTED", "REJECTED", "WITHDRAWN"].includes(app.status);

  return (
    <article className="rounded-xl border border-mist-200 bg-white p-3 shadow-soft">
      <div className="flex items-start justify-between gap-2">
        <Link to={`/applications/${app.id}`} className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink-900">{app.student?.firstName} {app.student?.lastName}</p>
          <p className="mt-1 line-clamp-2 text-xs text-ink-500">
            {isSpontaneous
              ? (app.desiredPosition || APPLICATION_TYPE_LABELS.SPONTANEOUS_REQUEST)
              : (app.internship?.title || "Offre supprimée")}
          </p>
        </Link>
        {app.matchScore != null && (
          <span className="shrink-0 font-mono-tag text-xs font-medium text-primary-700">{app.matchScore}%</span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {isSpontaneous && <Badge tone="accent">Spontanée</Badge>}
        {(app.student?.skills || []).slice(0, 3).map((skill) => (
          <span key={skill.id} className="rounded-full bg-mist px-2 py-0.5 text-xs text-ink-600">{skill.name}</span>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-mist-100 pt-2">
        <span className="text-xs text-ink-400">{formatDate(app.createdAt)}</span>
        <Link to={`/applications/${app.id}`} aria-label={`Voir le profil de ${app.student?.firstName || "la personne candidate"}`} className="rounded-full p-1.5 text-ink-500 hover:bg-mist hover:text-primary-700">
          <User size={15} />
        </Link>
      </div>
      <div className="mt-2">
        {canRecruit && !isFinal ? (
          <label className="block">
            <span className="sr-only">Changer le statut de la candidature de {app.student?.firstName} {app.student?.lastName}</span>
            <select
              value={app.status}
              disabled={acting}
              onChange={(event) => onChangeStatus(app, event.target.value)}
              className="w-full rounded-lg border border-mist-200 bg-white px-2 py-2 text-xs text-ink-700 focus:border-primary-500 focus:outline-none disabled:opacity-60"
            >
              {STATUS_COLUMNS.map((column) => <option key={column.key} value={column.key}>{column.label}</option>)}
            </select>
          </label>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <StatusBadge status={app.status} />
            {!canRecruit && <span className="text-xs text-ink-400">Lecture seule</span>}
          </div>
        )}
        {isFinal && app.status !== "WITHDRAWN" && <p className="mt-1 text-xs text-ink-400">Décision définitive</p>}
      </div>
    </article>
  );
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
        active ? "bg-primary-700 text-white" : "border border-mist-200 bg-white text-ink-700"
      }`}
    >
      {children}
    </button>
  );
}
