import { useCallback, useEffect, useState } from "react";
import { Building2, Search } from "lucide-react";
import { Input, Select } from "../../components/Input";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import { PageSkeleton } from "../../components/Loading";
import * as adminService from "../../services/adminService";

export default function AdminCompanies() {
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [verificationStatus, setVerificationStatus] = useState("");
  const [data, setData] = useState(null);
  const [state, setState] = useState("loading");
  const fetchData = useCallback(() => {
    setState("loading");
    adminService
      .getCompanies({ search: submittedSearch, verificationStatus, limit: 20 })
      .then((result) => {
        setData(result);
        setState("success");
      })
      .catch(() => setState("error"));
  }, [submittedSearch, verificationStatus]);
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = () => {
    if (submittedSearch === search) fetchData();
    else setSubmittedSearch(search);
  };
  if (state === "loading")
    return (
      <PageSkeleton />
    );
  if (state === "error")
    return <ErrorState title="Impossible de charger les entreprises" onRetry={fetchData} />;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink-900">Entreprises</h1>
        <p className="mt-1 text-sm text-ink-500">Profils, comptes et statut de vérification.</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          icon={Search}
          placeholder="Rechercher une entreprise"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <Select value={verificationStatus} onChange={(e) => setVerificationStatus(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="UNVERIFIED">Non vérifiées</option>
          <option value="PENDING">En attente</option>
          <option value="VERIFIED">Vérifiées</option>
          <option value="REJECTED">Refusées</option>
        </Select>
        <Button icon={Search} onClick={handleSearch}>
          Rechercher
        </Button>
      </div>
      {!data?.data.length ? (
        <EmptyState icon={Building2} title="Aucune entreprise trouvée" />
      ) : (
        <div className="overflow-x-auto rounded-card border border-mist-200 bg-white shadow-soft">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-mist-200 text-xs uppercase tracking-wide text-ink-400">
                <th className="px-5 py-3">Entreprise</th>
                <th className="px-5 py-3">Secteur</th>
                <th className="px-5 py-3">Compte</th>
                <th className="px-5 py-3">Vérification</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((company) => (
                <tr key={company.id} className="border-b border-mist-100 last:border-0">
                  <td className="px-5 py-3">
                    <a
                      className="font-medium text-primary-700 hover:underline"
                      href={`/entreprises/${company.slug || company.id}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {company.name}
                    </a>
                    <p className="text-xs text-ink-400">{company.user?.email}</p>
                  </td>
                  <td className="px-5 py-3 text-ink-500">{company.sector || "—"}</td>
                  <td className="px-5 py-3 text-ink-500">{company.user?.isActive ? "Actif" : "Désactivé"}</td>
                  <td className="px-5 py-3">
                    <span className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-ink-700">
                      {company.verificationStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
