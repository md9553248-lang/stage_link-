import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Inbox, Users, ClipboardCheck, ShieldCheck, Clock, ArrowRight } from "lucide-react";
import DashboardCard from "../../components/DashboardCard";
import StatusBadge from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import VerificationBadge from "../../components/VerificationBadge";
import MatchScore from "../../components/MatchScore";
import { PageSkeleton } from "../../components/Loading";
import { ApplicationTrendChart, PeriodSelect, StatusBreakdownChart } from "../../components/DashboardCharts";
import * as applicationService from "../../services/applicationService";
import * as companyService from "../../services/companyService";
import * as dashboardService from "../../services/dashboardService";

export default function CompanyOverview() {
  const [company, setCompany] = useState(null);
  const [applications, setApplications] = useState([]);
  const [status, setStatus] = useState("loading");
  const [period, setPeriod] = useState("30d");
  const [dashboard, setDashboard] = useState(null);

  const fetchData = () => {
    setStatus("loading");
    Promise.all([
      applicationService.list({ limit: 20 }),
      companyService.getMyProfile(),
      dashboardService.getCompanyDashboard(period),
    ])
      .then(([appsRes, companyData, dashboardData]) => {
        setApplications(appsRes.data);
        setCompany(companyData);
        setDashboard(dashboardData);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(fetchData, [period]);

  if (status === "loading") {
    return (
      <PageSkeleton />
    );
  }

  if (status === "error") {
    return <ErrorState title="Impossible de charger votre tableau de bord" onRetry={fetchData} />;
  }

  const stats = dashboard?.stats || {};
  const pendingReviewCount = (dashboard?.statusBreakdown || [])
    .filter((item) => ["PENDING", "REVIEWING", "PRESELECTED"].includes(item.status))
    .reduce((total, item) => total + item.count, 0);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="font-display text-xl font-semibold text-ink-900">Tableau de bord</h2>
            {company && <VerificationBadge status={company.verificationStatus} size="sm" />}
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-ink-500">Suivez vos offres et vos candidatures en un coup d'œil.</p><PeriodSelect value={period} onChange={setPeriod} /></div>
        </div>

        <Link
          to="/dashboard/entreprise/publier"
          className="inline-flex items-center gap-2 rounded-xl bg-primary-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-800 transition-colors"
        >
          + Publier une offre
        </Link>
        <Link
          to="/dashboard/entreprise/candidatures"
          className="inline-flex items-center gap-2 rounded-xl border border-mist-200 bg-white px-4 py-2 text-sm font-medium text-primary-700 shadow-sm transition-colors hover:border-primary-600"
        >
          Examiner les candidatures <ArrowRight size={15} />
        </Link>
      </div>

      {/* Verification Status Callout */}
      {company && company.verificationStatus === "UNVERIFIED" && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-primary-100 bg-primary-50/70 p-5">
          <div className="flex items-start gap-3.5">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm">
              <ShieldCheck size={20} />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-primary-900">
                Obtenez le badge officiel « Entreprise vérifiée »
              </p>
              <p className="mt-0.5 text-xs text-primary-800">
                Faites vérifier votre entreprise pour rassurer les candidats et présenter un profil plus fiable.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/entreprise/verification"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-800 transition-colors shrink-0"
          >
            Faire vérifier <ArrowRight size={13} />
          </Link>
        </div>
      )}

      {company && company.verificationStatus === "PENDING" && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-800">
          <div className="flex items-center gap-2.5">
            <Clock size={16} className="text-amber-600 shrink-0" />
            <span>Votre demande de vérification est actuellement en cours d'examen par notre équipe.</span>
          </div>
          <Link to="/dashboard/entreprise/verification" className="font-semibold text-amber-900 underline shrink-0">
            Suivre
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <DashboardCard label="Offres actives" value={stats.activeOffers || 0} icon={Briefcase} />
        <DashboardCard label="Candidatures reçues" value={stats.received || 0} icon={Inbox} tone="accent" />
        <DashboardCard label="Nouvelles candidatures" value={stats.newApplications || 0} icon={Inbox} tone="neutral" />
        <DashboardCard label="À examiner" value={pendingReviewCount} icon={Clock} tone="accent" />
        <DashboardCard label="Demandes spontanées" value={stats.spontaneous || 0} icon={ClipboardCheck} />
        <DashboardCard label="Entretiens" value={stats.interviews || 0} icon={Users} tone="neutral" />
        <DashboardCard label="Candidatures acceptées" value={stats.accepted || 0} icon={ClipboardCheck} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft"><h3 className="font-display text-base font-semibold text-ink-900">Évolution des candidatures</h3><ApplicationTrendChart data={dashboard?.applicationTrend} /></div>
        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft"><h3 className="font-display text-base font-semibold text-ink-900">Répartition des statuts</h3><StatusBreakdownChart data={dashboard?.statusBreakdown} /></div>
      </div>

      <div className="rounded-card border border-mist-200 bg-white p-4 shadow-soft sm:p-6">
        <h3 className="font-display text-base font-semibold text-ink-900">Performance des offres</h3>
        {(dashboard?.offerPerformance || []).length === 0 ? (
          <p className="mt-4 text-sm text-ink-400">Aucune offre à afficher.</p>
        ) : (
          <>
            <div className="mt-4 grid gap-3 sm:hidden">
              {dashboard.offerPerformance.map((offer) => (
                <article key={offer.id} className="rounded-xl border border-mist-100 p-3">
                  <h4 className="break-words text-sm font-medium text-ink-900">{offer.title}</h4>
                  <div className="mt-2 flex items-center justify-between gap-3 text-xs text-ink-500">
                    <span>{offer.status}</span>
                    <span>{offer.applicationCount} candidature{offer.applicationCount === 1 ? "" : "s"}</span>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-4 hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b border-mist-200 text-xs uppercase tracking-wide text-ink-300">
                    <th className="pb-3 font-medium">Offre</th>
                    <th className="pb-3 font-medium">Statut</th>
                    <th className="pb-3 font-medium">Candidatures</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.offerPerformance.map((offer) => (
                    <tr key={offer.id} className="border-b border-mist-100 last:border-0">
                      <td className="py-3 font-medium text-ink-900">{offer.title}</td>
                      <td className="py-3 text-ink-500">{offer.status}</td>
                      <td className="py-3 text-ink-500">{offer.applicationCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between gap-3"><h3 className="font-display text-base font-semibold text-ink-900">Activité récente</h3><Link to="/dashboard/entreprise/candidatures" className="text-sm font-medium text-primary-700">Voir tout</Link></div>
          {(dashboard?.recentActivity || []).length === 0 ? <p className="mt-5 text-sm text-ink-400">Aucune activité récente.</p> : <div className="mt-4 flex flex-col divide-y divide-mist-100">{dashboard.recentActivity.map((activity) => <div key={activity.id} className="py-3 first:pt-0"><p className="text-sm text-ink-700">{activity.label}</p><p className="mt-1 text-xs text-ink-400">{new Date(activity.createdAt).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}</p></div>)}</div>}
        </div>

        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between gap-3"><h3 className="font-display text-base font-semibold text-ink-900">Candidats recommandés</h3>{dashboard?.recommendedCandidates?.[0]?.internship?.id && <Link to={`/dashboard/entreprise/offres/${dashboard.recommendedCandidates[0].internship.id}/candidats-recommandes`} className="text-sm font-medium text-primary-700">Voir tous</Link>}</div>
          {(dashboard?.recommendedCandidates || []).length === 0 ? <p className="mt-5 text-sm text-ink-400">Aucun candidat recommandé pour le moment.</p> : <div className="mt-4 flex flex-col gap-3">{dashboard.recommendedCandidates.map((candidate) => <div key={`${candidate.student.id}-${candidate.internship.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-mist-100 p-3"><div className="min-w-0"><p className="truncate text-sm font-medium text-ink-900">{candidate.student.firstName} {candidate.student.lastName}</p><p className="truncate text-xs text-ink-500">{candidate.internship.title} · {candidate.student.domain?.name || candidate.student.program || "Profil professionnel"}</p><div className="mt-1 flex flex-wrap gap-1">{(candidate.student.skills || []).slice(0, 3).map((skill) => <span key={skill.id} className="rounded-full bg-mist px-2 py-0.5 text-[10px] text-ink-600">{skill.name}</span>)}</div></div><div className="flex shrink-0 items-center gap-2"><MatchScore score={candidate.score} /><Link to={`/etudiants/${candidate.student.id}`} target="_blank" className="text-xs font-medium text-primary-700 hover:underline">Voir le profil</Link></div></div>)}</div>}
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-ink-900">Candidatures récentes</h3>
          <Link to="/dashboard/entreprise/candidatures" className="text-sm font-medium text-primary-700 hover:text-primary-900">
            Voir tout
          </Link>
        </div>

        {applications.length === 0 ? (
          <EmptyState icon={Inbox} title="Aucune candidature reçue pour le moment" />
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-card border border-mist-200 bg-white shadow-soft sm:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-mist-200 text-xs uppercase tracking-wide text-ink-300">
                    <th className="px-5 py-3 font-medium">Candidat</th>
                    <th className="px-5 py-3 font-medium">Formation</th>
                    <th className="px-5 py-3 font-medium">Offre</th>
                    <th className="px-5 py-3 font-medium">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.slice(0, 6).map((app) => (
                    <tr key={app.id} className="border-b border-mist-200 last:border-0">
                      <td className="px-5 py-3.5 font-medium text-ink-900">
                        <Link to={`/applications/${app.id}`} className="hover:text-primary-700 hover:underline">
                          {app.student?.firstName} {app.student?.lastName}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-ink-500">{app.student?.program || "—"}</td>
                      <td className="px-5 py-3.5 text-ink-500">{app.internship?.title || "Offre supprimée"}</td>
                      <td className="px-5 py-3.5"><StatusBadge status={app.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 sm:hidden">
              {applications.slice(0, 6).map((app) => (
                <div key={app.id} className="rounded-card border border-mist-200 bg-white p-4 shadow-soft">
                  <div className="flex items-center justify-between">
                    <Link to={`/applications/${app.id}`} className="font-medium text-ink-900 hover:text-primary-700 hover:underline">
                      {app.student?.firstName} {app.student?.lastName}
                    </Link>
                    <StatusBadge status={app.status} />
                  </div>
                  <p className="mt-1 text-sm text-ink-500">{app.internship?.title || "Offre supprimée"}</p>
                  <p className="mt-1.5 text-xs text-ink-300">{app.student?.program || "—"}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
