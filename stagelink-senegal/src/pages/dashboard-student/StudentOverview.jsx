import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Bell,
  Briefcase,
  Clock,
  FileText,
  FileUser,
  Search,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";
import DashboardCard from "../../components/DashboardCard";
import StatusBadge from "../../components/StatusBadge";
import JobCard from "../../components/JobCard";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import Button from "../../components/Button";
import { Spinner, PageSkeleton } from "../../components/Loading";
import { ApplicationTrendChart, PeriodSelect, StatusBreakdownChart } from "../../components/DashboardCharts";
import { formatDate } from "../../utils/format";
import { normalizeInternship } from "../../utils/apiMappers";
import { useFavorites } from "../../hooks/useFavorites";
import { useAuth } from "../../context/AuthContext";
import * as applicationService from "../../services/applicationService";
import * as recommendationService from "../../services/recommendationService";
import * as dashboardService from "../../services/dashboardService";

export default function StudentOverview() {
  const { profile } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [applications, setApplications] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [recommendationsStatus, setRecommendationsStatus] = useState("loading"); // loading | success | incomplete | error
  const [status, setStatus] = useState("loading");
  const [period, setPeriod] = useState("30d");
  const [dashboard, setDashboard] = useState(null);

  const fetchData = () => {
    setStatus("loading");
    Promise.all([
      applicationService.list({ limit: 6 }),
      dashboardService.getCandidateDashboard(period),
    ])
      .then(([applicationsData, dashboardData]) => {
        setApplications(applicationsData.data);
        setDashboard(dashboardData);
        setStatus("success");
      })
      .catch(() => setStatus("error"));

    setRecommendationsStatus("loading");
    recommendationService
      .getRecommendedInternships({ limit: 3 })
      .then((data) => {
        setRecommended(data);
        setRecommendationsStatus("success");
      })
      .catch((err) => setRecommendationsStatus(err.status === 400 ? "incomplete" : "error"));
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
  const profileCompletion = dashboard?.profileCompletion?.percentage || 0;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink-900">
          Bonjour, {profile?.firstName || "vous"} 👋
        </h2>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-ink-500">Voici un aperçu de votre recherche de stage.</p><PeriodSelect value={period} onChange={setPeriod} /></div>
      </div>

      <section aria-label="Actions rapides" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <QuickAction to="/stages" icon={Search} label="Trouver un stage" />
        <QuickAction to="/dashboard/etudiant/candidatures" icon={FileText} label="Suivre mes candidatures" />
        <QuickAction to="/dashboard/etudiant/profil" icon={UserRound} label="Compléter mon profil" />
      </section>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <DashboardCard label="Candidatures envoyées" value={stats.total || 0} icon={FileText} />
        <DashboardCard label="En attente" value={stats.pending || 0} icon={Clock} tone="accent" />
        <DashboardCard label="En cours" value={stats.reviewing || 0} icon={Users} tone="neutral" />
        <DashboardCard label="Entretiens" value={stats.interviews || 0} icon={Users} tone="neutral" />
        <DashboardCard label="Acceptées" value={stats.accepted || 0} icon={Briefcase} />
        <DashboardCard label="Refusées" value={stats.rejected || 0} icon={FileText} tone="accent" />
        <DashboardCard label="Demandes spontanées" value={stats.spontaneous || 0} icon={FileText} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft"><h3 className="font-display text-base font-semibold text-ink-900">Évolution des candidatures</h3><ApplicationTrendChart data={dashboard?.applicationTrend} /></div>
        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft"><h3 className="font-display text-base font-semibold text-ink-900">Répartition des statuts</h3><StatusBreakdownChart data={dashboard?.statusBreakdown} /></div>
      </div>

      <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
        <div className="flex items-center justify-between gap-3"><h3 className="font-display text-base font-semibold text-ink-900">Complétion du profil</h3><span className="font-display text-lg font-semibold text-primary-700">{profileCompletion}%</span></div>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-mist-100"
          role="progressbar"
          aria-label="Complétion du profil"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={profileCompletion}
        >
          <div className="h-full rounded-full bg-primary-600" style={{ width: `${profileCompletion}%` }} />
        </div>
        {dashboard?.profileCompletion?.missing?.length > 0 && <p className="mt-3 text-sm text-ink-500">À compléter : {dashboard.profileCompletion.missing.join(", ")}</p>}
        <Link to="/dashboard/etudiant/profil" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary-700 hover:text-primary-900">
          {profileCompletion < 100 ? "Compléter mon profil" : "Voir mon profil"} <ArrowRight size={14} />
        </Link>
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
          <h3 className="font-display text-base font-semibold text-ink-900">Activité récente</h3>
          {(dashboard?.recentActivity || []).length > 0 ? (
            <ul className="mt-4 divide-y divide-mist-100">
              {dashboard.recentActivity.slice(0, 5).map((activity) => {
                const isNotification = activity.id.startsWith("notification-");
                const ActivityIcon = isNotification ? Bell : Activity;
                return (
                  <li key={activity.id} className="flex items-start gap-3 py-3 first:pt-0">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                      <ActivityIcon size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-ink-700">{activity.label}</p>
                      <p className="mt-1 text-xs text-ink-400">{formatDate(activity.createdAt)}</p>
                    </div>
                    {activity.relatedId && !isNotification && (
                      <Link to={`/applications/${activity.relatedId}`} className="shrink-0 text-xs font-medium text-primary-700 hover:underline">
                        Voir
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink-500">Votre activité récente apparaîtra ici.</p>
          )}
        </div>

        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-base font-semibold text-ink-900">Mon espace</h3>
            <Link to="/dashboard/etudiant/cv" className="text-sm font-medium text-primary-700 hover:underline">
              Créer mon CV
            </Link>
          </div>
          <p className="mt-2 text-sm text-ink-500">
            Gardez votre profil à jour et préparez un CV à partir de vos informations enregistrées.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button as={Link} to="/dashboard/etudiant/profil" variant="secondary" size="sm" icon={UserRound}>
              Mon profil
            </Button>
            <Button as={Link} to="/dashboard/etudiant/cv" variant="secondary" size="sm" icon={FileUser}>
              Mon CV
            </Button>
          </div>
        </div>
      </section>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-ink-900">Mes candidatures récentes</h3>
          <Link to="/dashboard/etudiant/candidatures" className="text-sm font-medium text-primary-700 hover:text-primary-900">
            Voir tout
          </Link>
        </div>

        {applications.length > 0 ? (
          <>
            <div className="hidden overflow-hidden rounded-card border border-mist-200 bg-white shadow-soft sm:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-mist-200 text-xs uppercase tracking-wide text-ink-300">
                    <th className="px-5 py-3 font-medium">Entreprise</th>
                    <th className="px-5 py-3 font-medium">Stage</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.slice(0, 4).map((app) => (
                    <tr key={app.id} className="border-b border-mist-200 last:border-0">
                      <td className="px-5 py-3.5 font-medium text-ink-900">{app.internship?.company?.name || "—"}</td>
                      <td className="px-5 py-3.5 text-ink-500">{app.internship?.title || "Offre supprimée"}</td>
                      <td className="px-5 py-3.5 text-ink-500">{formatDate(app.createdAt)}</td>
                      <td className="px-5 py-3.5"><StatusBadge status={app.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 sm:hidden">
              {applications.slice(0, 4).map((app) => (
                <div key={app.id} className="rounded-card border border-mist-200 bg-white p-4 shadow-soft">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-ink-900">{app.internship?.company?.name || "—"}</p>
                    <StatusBadge status={app.status} />
                  </div>
                  <p className="mt-1 text-sm text-ink-500">{app.internship?.title || "Offre supprimée"}</p>
                  <p className="mt-1 text-xs text-ink-300">{formatDate(app.createdAt)}</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <EmptyState title="Aucune candidature envoyée" description="Parcourez les offres pour postuler à votre premier stage." />
        )}
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-ink-900">🎯 Recommandé pour vous</h3>
          {recommendationsStatus === "success" && recommended.length > 0 && (
            <Link to="/recommendations" className="flex items-center gap-1 text-sm font-medium text-primary-700 hover:text-primary-900">
              Voir toutes les recommandations <ArrowRight size={14} />
            </Link>
          )}
        </div>

        {recommendationsStatus === "loading" && (
          <div className="flex justify-center py-6"><Spinner size={22} /></div>
        )}

        {recommendationsStatus === "incomplete" && (
          <EmptyState
            icon={Sparkles}
            title="Votre profil n'est pas encore suffisamment complet"
            description="Complétez votre profil pour recevoir de meilleures recommandations."
            action={<Button as={Link} to="/dashboard/etudiant/profil">Compléter mon profil</Button>}
          />
        )}

        {recommendationsStatus === "success" && recommended.length === 0 && (
          <EmptyState
            title="Aucune recommandation pour le moment"
            description="Nous n'avons pas encore trouvé d'offre correspondant à votre profil."
            action={<Button as={Link} to="/dashboard/etudiant/profil">Modifier mes préférences</Button>}
          />
        )}

        {recommendationsStatus === "success" && recommended.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {recommended.map(({ internship, score }) => {
              const job = normalizeInternship(internship);
              return (
                <JobCard
                  key={job.id}
                  job={job}
                  favorite={isFavorite(job.id)}
                  onToggleFavorite={toggleFavorite}
                  matchScore={score}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function QuickAction({ to, icon: Icon, label }) {
  return (
    <Link
      to={to}
      className="flex min-h-14 items-center gap-3 rounded-card border border-mist-200 bg-white px-4 py-3 text-sm font-medium text-ink-900 shadow-soft transition-colors hover:border-primary-100 hover:bg-primary-50"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-700">
        <Icon size={17} />
      </span>
      <span className="flex-1">{label}</span>
      <ArrowRight size={15} className="text-primary-700" />
    </Link>
  );
}
