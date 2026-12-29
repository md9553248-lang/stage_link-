import { useEffect, useState } from "react";
import { Search, UserRound } from "lucide-react";
import { Input, Select } from "../../components/Input";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import Button from "../../components/Button";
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
import { formatApiError } from "../../utils/formatApiError";

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [data, setData] = useState({ data: [], pagination: {} });
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");

  const fetchData = () => {
    setState("loading");
    adminService
      .getUsers({ search, role, limit: 20 })
      .then((result) => {
        setData(result);
        setState("success");
      })
      .catch((err) => {
        setError(formatApiError(err, "Impossible de charger les utilisateurs"));
        setState("error");
      });
  };
  useEffect(fetchData, [role]);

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
      fetchData();
    } catch (err) {
      setError(formatApiError(err, "Impossible de modifier le compte"));
    }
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
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          icon={Search}
          placeholder="Rechercher par nom ou email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchData()}
        />
        <Select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Tous les rôles</option>
          <option value="STUDENT">Étudiants</option>
          <option value="COMPANY">Entreprises</option>
          <option value="ADMIN">Administrateurs</option>
        </Select>
        <Button icon={Search} onClick={fetchData}>
          Rechercher
        </Button>
      </div>
      {data.data.length === 0 ? (
        <EmptyState icon={UserRound} title="Aucun utilisateur trouvé" />
      ) : (
        <div className="overflow-x-auto rounded-card border border-mist-200 bg-white shadow-soft">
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
                  <td className="px-5 py-3 text-ink-500">
                    {new Date(user.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${user.isActive ? "bg-primary-50 text-primary-700" : "bg-danger-100 text-danger-600"}`}
                    >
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
      )}
      <ConfirmDialog request={dialog} onClose={() => setDialog(null)} />
    </div>
  );
}
