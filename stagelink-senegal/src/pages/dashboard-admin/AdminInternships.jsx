import { useEffect, useState } from "react";
import { Briefcase, Search } from "lucide-react";
import { Input, Select } from "../../components/Input";
import Button from "../../components/Button";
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
import ConfirmDialog from "../../components/ConfirmDialog";
import * as adminService from "../../services/adminService";

export default function AdminInternships() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [data, setData] = useState(null);
  const [state, setState] = useState("loading");
  const fetchData = () => {
    setState("loading");
    adminService
      .getInternships({ search, status, limit: 20 })
      .then((result) => {
        setData(result);
        setState("success");
      })
      .catch(() => setState("error"));
  };
  useEffect(fetchData, [status]);
  const [dialog, setDialog] = useState(null);
  const toggle = (item) => {
    const next = item.status === "PUBLISHED" ? "CLOSED" : "PUBLISHED";
    setDialog({
      title: `${next === "CLOSED" ? "Fermer" : "Réactiver"} cette offre ?`,
      message: item.title,
      onConfirm: async () => {
        await adminService.updateInternshipStatus(item.id, next);
        fetchData();
      },
    });
  };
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
  if (state === "error") return <ErrorState title="Impossible de charger les offres" onRetry={fetchData} />;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink-900">Offres</h1>
        <p className="mt-1 text-sm text-ink-500">Consultation et modération des offres existantes.</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          icon={Search}
          placeholder="Rechercher une offre"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchData()}
        />
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="PUBLISHED">Publiées</option>
          <option value="DRAFT">Brouillons</option>
          <option value="CLOSED">Fermées</option>
        </Select>
        <Button icon={Search} onClick={fetchData}>
          Rechercher
        </Button>
      </div>
      {!data?.data.length ? (
        <EmptyState icon={Briefcase} title="Aucune offre trouvée" />
      ) : (
        <div className="overflow-x-auto rounded-card border border-mist-200 bg-white shadow-soft">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-mist-200 text-xs uppercase tracking-wide text-ink-400">
                <th className="px-5 py-3">Offre</th>
                <th className="px-5 py-3">Entreprise</th>
                <th className="px-5 py-3">Domaine</th>
                <th className="px-5 py-3">Statut</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((item) => (
                <tr key={item.id} className="border-b border-mist-100 last:border-0">
                  <td className="px-5 py-3 font-medium text-ink-900">{item.title}</td>
                  <td className="px-5 py-3 text-ink-600">{item.company?.name || "—"}</td>
                  <td className="px-5 py-3 text-ink-500">{item.domain}</td>
                  <td className="px-5 py-3">
                    <span className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-ink-700">
                      {item.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Button size="sm" variant="secondary" onClick={() => toggle(item)}>
                      {item.status === "PUBLISHED" ? "Fermer" : "Réactiver"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog request={dialog} onClose={() => setDialog(null)} />
    </div>
  );
}
