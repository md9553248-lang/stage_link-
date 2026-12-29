import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import { PageSkeleton } from "../../components/Loading";
import { openProtectedFile } from "../../utils/protectedFile";
import ConfirmDialog from "../../components/ConfirmDialog";
import Pagination from "../../components/Pagination";
import Toast from "../../components/Toast";
import { useToast } from "../../hooks/useToast";
import * as adminService from "../../services/adminService";
import { formatApiError } from "../../utils/formatApiError";

export default function AdminVerifications() {
  const [data, setData] = useState(null);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const { toast, showToast, clearToast } = useToast();
  const fetchData = () => {
    setState("loading");
    setError("");
    adminService
      .getVerifications({ status: "PENDING", limit: 20, page })
      .then((result) => {
        setData(result);
        setState("success");
      })
      .catch((err) => {
        setError(formatApiError(err, "Impossible de charger les vérifications"));
        setState("error");
      });
  };
  useEffect(fetchData, [page]);
  const [docs, setDocs] = useState({});
  const showDocuments = async (id) => {
    try {
      const request = await adminService.getVerification(id);
      setDocs((previous) => ({ ...previous, [id]: request.documents || [] }));
    } catch (err) {
      showToast(formatApiError(err, "Impossible de charger les documents"), "error");
    }
  };
  const [dialog, setDialog] = useState(null);
  const send = async (item, status, reason) => {
    try {
      await adminService.reviewVerification(item.id, status, reason);
      showToast(status === "VERIFIED" ? "Entreprise vérifiée." : "Demande refusée.");
      if (page === 1) fetchData();
      else setPage(1);
    } catch (err) {
      showToast(formatApiError(err, "Impossible de traiter la demande"), "error");
    }
  };
  const review = (item, status) =>
    setDialog(
      status === "REJECTED"
        ? {
            title: "Refuser la vérification",
            reasonLabel: "Motif du refus",
            danger: true,
            onConfirm: (reason) => send(item, status, reason),
          }
        : {
            title: "Approuver cette entreprise ?",
            message: item.company?.name,
            onConfirm: () => send(item, status, null),
          },
    );
  if (state === "loading")
    return (
      <PageSkeleton />
    );
  if (state === "error")
    return <ErrorState title={error || "Impossible de charger les vérifications"} onRetry={fetchData} />;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink-900">Vérifications</h1>
        <p className="mt-1 text-sm text-ink-500">Demandes en attente de revue administrative.</p>
      </div>
      {!data?.data.length ? (
        <EmptyState icon={CheckCircle2} title="Aucune vérification en attente" />
      ) : (
        <>
          <div className="grid gap-3 lg:hidden">
            {data.data.map((item) => (
              <article key={item.id} className="rounded-card border border-mist-200 bg-white p-4 shadow-soft">
                <h2 className="break-words font-medium text-ink-900">{item.company?.name || "—"}</h2>
                <dl className="mt-3 grid grid-cols-1 gap-3 border-t border-mist-100 pt-3 text-sm">
                  <div><dt className="text-xs text-ink-400">Raison sociale</dt><dd className="mt-0.5 break-words text-ink-700">{item.legalName}</dd></div>
                  <div><dt className="text-xs text-ink-400">Contact</dt><dd className="mt-0.5 break-all text-ink-700">{item.contactEmail}</dd><dd className="break-words text-ink-500">{item.contactPhone}</dd></div>
                  <div>
                    <dt className="text-xs text-ink-400">Documents</dt>
                    <dd className="mt-1 text-ink-700">
                      {docs[item.id] ? (
                        docs[item.id].length ? (
                          docs[item.id].map((doc) => (
                            <button
                              key={doc.id}
                              type="button"
                              className="block min-h-10 break-all py-2 text-left font-medium text-primary-700 hover:underline"
                              onClick={() =>
                                openProtectedFile(`/company/verification/documents/${doc.id}/download`, {
                                  onError: (err) => showToast(formatApiError(err, "Impossible d'ouvrir ce document"), "error"),
                                })
                              }
                            >
                              {doc.fileName}
                            </button>
                          ))
                        ) : (
                          "Aucun document"
                        )
                      ) : (
                        <button
                          type="button"
                          className="min-h-10 py-2 font-medium text-primary-700 hover:underline"
                          onClick={() => showDocuments(item.id)}
                        >
                          Voir les documents
                        </button>
                      )}
                    </dd>
                  </div>
                </dl>
                <div className="mt-3 flex gap-2 border-t border-mist-100 pt-3">
                  <Button size="sm" className="flex-1" onClick={() => review(item, "VERIFIED")}>Approuver</Button>
                  <Button size="sm" variant="danger" className="flex-1" onClick={() => review(item, "REJECTED")}>Refuser</Button>
                </div>
              </article>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-card border border-mist-200 bg-white shadow-soft lg:block">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead>
                <tr className="border-b border-mist-200 text-xs uppercase tracking-wide text-ink-400">
                  <th className="px-5 py-3">Entreprise</th>
                  <th className="px-5 py-3">Raison sociale</th>
                  <th className="px-5 py-3">Contact</th>
                  <th className="px-5 py-3">Documents</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((item) => (
                  <tr key={item.id} className="border-b border-mist-100 last:border-0">
                    <td className="px-5 py-3 font-medium text-ink-900">{item.company?.name || "—"}</td>
                    <td className="px-5 py-3 text-ink-600">{item.legalName}</td>
                    <td className="px-5 py-3 text-ink-500">{item.contactEmail}<br />{item.contactPhone}</td>
                    <td className="px-5 py-3 text-ink-500">
                      {docs[item.id] ? (
                        docs[item.id].length ? (
                          docs[item.id].map((doc) => (
                            <button
                              key={doc.id}
                              type="button"
                              className="block text-left font-medium text-primary-700 hover:underline"
                              onClick={() =>
                                openProtectedFile(`/company/verification/documents/${doc.id}/download`, {
                                  onError: (err) => showToast(formatApiError(err, "Impossible d'ouvrir ce document"), "error"),
                                })
                              }
                            >
                              {doc.fileName}
                            </button>
                          ))
                        ) : (
                          "Aucun document"
                        )
                      ) : (
                        <button type="button" className="font-medium text-primary-700 hover:underline" onClick={() => showDocuments(item.id)}>
                          Voir les documents
                        </button>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" onClick={() => review(item, "VERIFIED")}>Approuver</Button>
                        <Button size="sm" variant="danger" onClick={() => review(item, "REJECTED")}>Refuser</Button>
                      </div>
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
