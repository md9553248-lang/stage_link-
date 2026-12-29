import { useCallback, useEffect, useState } from "react";
import { Briefcase, Search } from "lucide-react";
import { Input, Select } from "../../components/Input";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import { PageSkeleton } from "../../components/Loading";
import ConfirmDialog from "../../components/ConfirmDialog";
import Pagination from "../../components/Pagination";
import Toast from "../../components/Toast";
import { useToast } from "../../hooks/useToast";
import * as adminService from "../../services/adminService";
import { formatApiError } from "../../utils/formatApiError";

export default function AdminInternships() {
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [state, setState] = useState("loading");
  const { toast, showToast, clearToast } = useToast();
  const fetchData = useCallback(() => {
    setState("loading");
    adminService
      .getInternships({ search: submittedSearch, status, limit: 20, page })
      .then((result) => {
        setData(result);
        setState("success");
      })
      .catch(() => setState("error"));
  }, [page, status, submittedSearch]);
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = () => {
    if (submittedSearch === search) fetchData();
    else {
      setPage(1);
      setSubmittedSearch(search);
    }
  };
  const [dialog, setDialog] = useState(null);
  const toggle = (item) => {
    const next = item.status === "PUBLISHED" ? "CLOSED" : "PUBLISHED";
    setDialog({
      title: `${next === "CLOSED" ? "Fermer" : "Réactiver"} cette offre ?`,
      message: item.title,
      onConfirm: async () => {
        try {
          await adminService.updateInternshipStatus(item.id, next);
          showToast(next === "CLOSED" ? "Offre fermée." : "Offre réactivée.");
          if (page === 1) fetchData();
          else setPage(1);
        } catch (err) {
          showToast(formatApiError(err, "Impossible de modifier le statut de l'offre"), "error");
        }
      },
    });
  };
  if (state === "loading")
    return (
      <PageSkeleton />
    );
  if (state === "error") return <ErrorState title="Impossible de charger les offres" onRetry={fetchData} />;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink-900">Offres</h1>
        <p className="mt-1 text-sm text-ink-500">Consultation et modération des offres existantes.</p>
      </div>
      <div className="flex flex-col gap-3 lg:flex-row">
        <Input
          icon={Search}
          placeholder="Rechercher une offre"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">Tous les statuts</option>
          <option value="PUBLISHED">Publiées</option>
          <option value="DRAFT">Brouillons</option>
          <option value="CLOSED">Fermées</option>
        </Select>
        <Button icon={Search} onClick={handleSearch}>
          Rechercher
        </Button>
      </div>
      {!data?.data.length ? (
        <EmptyState icon={Briefcase} title="Aucune offre trouvée" />
      ) : (
        <>
          <div className="grid gap-3 lg:hidden">
            {data.data.map((item) => (
              <article key={item.id} className="rounded-card border border-mist-200 bg-white p-4 shadow-soft">
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <h2 className="break-words font-medium text-ink-900">{item.title}</h2>
                  <span className="shrink-0 rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-ink-700">{item.status}</span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-mist-100 pt-3 text-sm">
                  <div><dt className="text-xs text-ink-400">Entreprise</dt><dd className="mt-0.5 break-words text-ink-700">{item.company?.name || "—"}</dd></div>
                  <div><dt className="text-xs text-ink-400">Domaine</dt><dd className="mt-0.5 break-words text-ink-700">{item.domain || "—"}</dd></div>
                </dl>
                <Button size="sm" variant="secondary" className="mt-3 w-full" onClick={() => toggle(item)}>
                  {item.status === "PUBLISHED" ? "Fermer l'offre" : "Réactiver l'offre"}
                </Button>
              </article>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-card border border-mist-200 bg-white shadow-soft lg:block">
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
                      <span className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-ink-700">{item.status}</span>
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
        </>
      )}
      <Pagination page={page} totalPages={data?.pagination?.pages || 0} onChange={setPage} />
      <ConfirmDialog request={dialog} onClose={() => setDialog(null)} />
      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
