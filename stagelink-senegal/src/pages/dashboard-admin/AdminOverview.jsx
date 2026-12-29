import { useEffect, useState } from "react";
import { Briefcase, Building2, ClipboardList, ShieldCheck, UserPlus, Users } from "lucide-react";
import DashboardCard from "../../components/DashboardCard";
import ErrorState from "../../components/ErrorState";
import { PageSkeleton } from "../../components/Loading";
import { PeriodSelect } from "../../components/DashboardCharts";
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
<<<<<<< HEAD
      <PageSkeleton />
=======
<<<<<<< HEAD
      <PageSkeleton />
=======
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size={28} />
      </div>
>>>>>>> f2f78fdb910351ecccfba3c7d1e8190f1b940470
>>>>>>> origin/main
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
      <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
        <h3 className="font-display text-base font-semibold text-ink-900">Alertes actuelles</h3>
        <p className="mt-3 text-sm text-ink-600">
          {stats.pendingVerifications} demande(s) de vérification attendent une revue.
        </p>
      </div>
    </div>
  );
}
