import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Building2, ClipboardList, ShieldCheck, UserPlus, Users } from "lucide-react";
import DashboardCard from "../../components/DashboardCard";
import ErrorState from "../../components/ErrorState";
import { PageSkeleton } from "../../components/Loading";
import { ApplicationTrendChart, PeriodSelect, StatusBreakdownChart } from "../../components/DashboardCharts";
import * as dashboardService from "../../services/dashboardService";

export default function AdminOverview() {
  const [period, setPeriod] = useState("30d");
  const [data, setData] = useState(null);
  const [state, setState] = useState("loading");

  const fetchData = () => {
    setState("loading");
    dashboardService
      .getAdminDashboard(period)
      .then(setData)
      .then(() => setState("success"))
      .catch(() => setState("error"));
  };

  useEffect(fetchData, [period]);

  if (state === "loading")
    return (
      <PageSkeleton />
    );
  if (state === "error")
    return <ErrorState title="Impossible de charger le tableau de bord administrateur" onRetry={fetchData} />;

  const stats = data.stats;
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-900">Vue d'ensemble</h2>
          <p className="mt-1 text-sm text-ink-500">Indicateurs réels de la plateforme.</p>
        </div>
        <PeriodSelect value={period} onChange={setPeriod} />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <DashboardCard label="Utilisateurs" value={stats.users} icon={Users} />
        <DashboardCard label="Candidats" value={stats.candidates} icon={UserPlus} tone="accent" />
        <DashboardCard label="Entreprises" value={stats.companies} icon={Building2} tone="neutral" />
        <DashboardCard label="Entreprises vérifiées" value={stats.verifiedCompanies} icon={ShieldCheck} />
        <DashboardCard label="Offres actives" value={stats.activeOffers} icon={Briefcase} />
        <DashboardCard label="Candidatures" value={stats.applications} icon={ClipboardList} tone="accent" />
        <DashboardCard label="Nouvelles inscriptions" value={stats.newUsers} icon={UserPlus} tone="neutral" />
        <DashboardCard
          label="Vérifications en attente"
          value={stats.pendingVerifications}
          icon={ShieldCheck}
          tone="accent"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
          <h3 className="font-display text-base font-semibold text-ink-900">Évolution des candidatures</h3>
          <ApplicationTrendChart data={data.applicationTrend} />
        </div>
        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
          <h3 className="font-display text-base font-semibold text-ink-900">Répartition des statuts</h3>
          <StatusBreakdownChart data={data.statusBreakdown} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-ink-900">Alertes actuelles</h3>
              <p className="mt-3 text-sm text-ink-600">
                {stats.pendingVerifications} demande{stats.pendingVerifications === 1 ? "" : "s"} de vérification en attente.
              </p>
            </div>
            {stats.pendingVerifications > 0 && (
              <Link
                to="/dashboard/admin/verifications"
                className="rounded-xl bg-primary-700 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-800"
              >
                Examiner
              </Link>
            )}
          </div>
        </div>

        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
          <h3 className="font-display text-base font-semibold text-ink-900">Activité récente</h3>
          {data.recentActivity.length === 0 ? (
            <p className="mt-3 text-sm text-ink-400">Aucune activité récente.</p>
          ) : (
            <ul className="mt-3 divide-y divide-mist-100">
              {data.recentActivity.map((activity) => (
                <li key={activity.id} className="py-3 first:pt-0">
                  <p className="text-sm text-ink-700">{activity.label}</p>
                  <p className="mt-1 text-xs text-ink-400">
                    {new Date(activity.createdAt).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
