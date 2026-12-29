import { useCallback, useEffect, useState } from "react";
import { Search, UserRound } from "lucide-react";
import { Input, Select } from "../../components/Input";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import Button from "../../components/Button";
import { PageSkeleton } from "../../components/Loading";
import ConfirmDialog from "../../components/ConfirmDialog";
import Pagination from "../../components/Pagination";
import Toast from "../../components/Toast";
import { useToast } from "../../hooks/useToast";
import * as adminService from "../../services/adminService";
import { formatApiError } from "../../utils/formatApiError";

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ data: [], pagination: {} });
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const { toast, showToast, clearToast } = useToast();

  const fetchData = useCallback(() => {
    setState("loading");
    setError("");
    adminService
      .getUsers({ search: submittedSearch, role, limit: 20, page })
      .then((result) => {
        setData(result);
        setState("success");
      })
      .catch((err) => {
        setError(formatApiError(err, "Impossible de charger les utilisateurs"));
        setState("error");
      });
  }, [page, role, submittedSearch]);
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
  const toggleStatus = (user) =>
    setDialog({
      title: `${user.isActive ? "Désactiver" : "Réactiver"} ce compte ?`,
      message: user.email,
      danger: user.isActive,
      onConfirm: () => changeStatus(user),
    });

  const changeStatus = async (user) => {
    try {
      await adminService.updateUserStatus(user.id, !user.isActive);
      showToast(user.isActive ? "Compte désactivé." : "Compte réactivé.");
      fetchData();
    } catch (err) {
      showToast(formatApiError(err, "Impossible de modifier le compte"), "error");
    }
  };

  if (state === "loading")
    return (
      <PageSkeleton />
    );
  if (state === "error")
    return <ErrorState title={error || "Impossible de charger les utilisateurs"} onRetry={fetchData} />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink-900">Utilisateurs</h1>
        <p className="mt-1 text-sm text-ink-500">
          Comptes de la plateforme, sans données d’authentification.
        </p>
      </div>
      <div className="flex flex-col gap-3 lg:flex-row">
        <Input
          icon={Search}
          placeholder="Rechercher par nom ou email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <Select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
          <option value="">Tous les rôles</option>
          <option value="STUDENT">Étudiants</option>
          <option value="COMPANY">Entreprises</option>
          <option value="ADMIN">Administrateurs</option>
        </Select>
        <Button icon={Search} onClick={handleSearch}>
          Rechercher
        </Button>
      </div>
      {data.data.length === 0 ? (
        <EmptyState icon={UserRound} title="Aucun utilisateur trouvé" />
      ) : (
        <>
          <div className="grid gap-3 lg:hidden">
            {data.data.map((user) => (
              <article key={user.id} className="rounded-card border border-mist-200 bg-white p-4 shadow-soft">
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words font-medium text-ink-900">
                      {user.studentProfile
                        ? `${user.studentProfile.firstName} ${user.studentProfile.lastName}`
                        : user.companyProfile?.name || user.email}
                    </p>
                    <p className="break-all text-xs text-ink-400">{user.email}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${user.isActive ? "bg-primary-50 text-primary-700" : "bg-danger-100 text-danger-600"}`}>
                    {user.isActive ? "Actif" : "Désactivé"}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-mist-100 pt-3 text-sm">
                  <div><dt className="text-xs text-ink-400">Rôle</dt><dd className="mt-0.5 text-ink-700">{user.role}</dd></div>
                  <div><dt className="text-xs text-ink-400">Création</dt><dd className="mt-0.5 text-ink-700">{new Date(user.createdAt).toLocaleDateString("fr-FR")}</dd></div>
                </dl>
                {user.role !== "ADMIN" && (
                  <Button size="sm" variant="secondary" className="mt-3 w-full" onClick={() => toggleStatus(user)}>
                    {user.isActive ? "Désactiver le compte" : "Réactiver le compte"}
                  </Button>
                )}
              </article>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-card border border-mist-200 bg-white shadow-soft lg:block">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-mist-200 text-xs uppercase tracking-wide text-ink-400">
                  <th className="px-5 py-3">Utilisateur</th>
                  <th className="px-5 py-3">Rôle</th>
                  <th className="px-5 py-3">Création</th>
                  <th className="px-5 py-3">Statut</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((user) => (
                  <tr key={user.id} className="border-b border-mist-100 last:border-0">
                    <td className="px-5 py-3">
                      <p className="font-medium text-ink-900">
                        {user.studentProfile
                          ? `${user.studentProfile.firstName} ${user.studentProfile.lastName}`
                          : user.companyProfile?.name || user.email}
                      </p>
                      <p className="text-xs text-ink-400">{user.email}</p>
                    </td>
                    <td className="px-5 py-3 text-ink-600">{user.role}</td>
                    <td className="px-5 py-3 text-ink-500">{new Date(user.createdAt).toLocaleDateString("fr-FR")}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${user.isActive ? "bg-primary-50 text-primary-700" : "bg-danger-100 text-danger-600"}`}>
                        {user.isActive ? "Actif" : "Désactivé"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      {user.role !== "ADMIN" && (
                        <Button size="sm" variant="secondary" onClick={() => toggleStatus(user)}>
                          {user.isActive ? "Désactiver" : "Réactiver"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <Pagination page={page} totalPages={data.pagination.pages || 0} onChange={setPage} />
      <ConfirmDialog request={dialog} onClose={() => setDialog(null)} />
      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
