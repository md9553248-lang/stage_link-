import { useCallback, useEffect, useState } from "react";
import { Search, GraduationCap } from "lucide-react";
import { Input } from "../../components/Input";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import { PageSkeleton } from "../../components/Loading";
import Pagination from "../../components/Pagination";
import * as adminService from "../../services/adminService";

export default function AdminStudents() {
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [state, setState] = useState("loading");
  const fetchData = useCallback(() => {
    setState("loading");
    adminService
      .getStudents({ search: submittedSearch, limit: 20, page })
      .then((result) => {
        setData(result);
        setState("success");
      })
      .catch(() => setState("error"));
  }, [page, submittedSearch]);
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
  if (state === "loading")
    return (
      <PageSkeleton />
    );
  if (state === "error")
    return <ErrorState title="Impossible de charger les étudiants" onRetry={fetchData} />;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink-900">Étudiants</h1>
        <p className="mt-1 text-sm text-ink-500">Profils professionnels et domaines associés.</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          icon={Search}
          placeholder="Rechercher un étudiant"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <Button icon={Search} onClick={handleSearch}>
          Rechercher
        </Button>
      </div>
      {!data?.data.length ? (
        <EmptyState icon={GraduationCap} title="Aucun étudiant trouvé" />
      ) : (
        <>
          <div className="grid gap-3 lg:hidden">
            {data.data.map((student) => (
              <article key={student.id} className="rounded-card border border-mist-200 bg-white p-4 shadow-soft">
                <a
                  className="font-medium text-primary-700 hover:underline"
                  href={`/etudiants/${student.id}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {student.firstName} {student.lastName}
                </a>
                <p className="break-all text-xs text-ink-400">{student.user?.email}</p>
                <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-mist-100 pt-3 text-sm">
                  <div><dt className="text-xs text-ink-400">Domaine</dt><dd className="mt-0.5 break-words text-ink-700">{student.domain?.name || "—"}</dd></div>
                  <div><dt className="text-xs text-ink-400">Profil complété</dt><dd className="mt-0.5 text-ink-700">{student.profileCompletion || 0}%</dd></div>
                  <div className="col-span-2"><dt className="text-xs text-ink-400">Formation</dt><dd className="mt-0.5 break-words text-ink-700">{student.program || student.school || "—"}</dd></div>
                </dl>
              </article>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-card border border-mist-200 bg-white shadow-soft lg:block">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b border-mist-200 text-xs uppercase tracking-wide text-ink-400">
                  <th className="px-5 py-3">Étudiant</th>
                  <th className="px-5 py-3">Domaine</th>
                  <th className="px-5 py-3">Formation</th>
                  <th className="px-5 py-3">Profil</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((student) => (
                  <tr key={student.id} className="border-b border-mist-100 last:border-0">
                    <td className="px-5 py-3">
                      <a
                        className="font-medium text-primary-700 hover:underline"
                        href={`/etudiants/${student.id}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {student.firstName} {student.lastName}
                      </a>
                      <p className="text-xs text-ink-400">{student.user?.email}</p>
                    </td>
                    <td className="px-5 py-3 text-ink-600">{student.domain?.name || "—"}</td>
                    <td className="px-5 py-3 text-ink-500">{student.program || student.school || "—"}</td>
                    <td className="px-5 py-3 text-ink-500">{student.profileCompletion || 0}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <Pagination page={page} totalPages={data?.pagination?.pages || 0} onChange={setPage} />
    </div>
  );
}
