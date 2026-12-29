import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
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
import { openProtectedFile } from "../../utils/protectedFile";
import ConfirmDialog from "../../components/ConfirmDialog";
import * as adminService from "../../services/adminService";
import { formatApiError } from "../../utils/formatApiError";

export default function AdminVerifications() {
  const [data, setData] = useState(null);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const fetchData = () => {
    setState("loading");
    adminService
      .getVerifications({ status: "PENDING", limit: 20 })
      .then((result) => {
        setData(result);
        setState("success");
      })
      .catch((err) => {
        setError(formatApiError(err, "Impossible de charger les vérifications"));
        setState("error");
      });
  };
  useEffect(fetchData, []);
  const [docs, setDocs] = useState({});
  const showDocuments = async (id) => {
    try {
      const request = await adminService.getVerification(id);
      setDocs((previous) => ({ ...previous, [id]: request.documents || [] }));
    } catch (err) {
      setError(formatApiError(err, "Impossible de charger les documents"));
    }
  };
  const [dialog, setDialog] = useState(null);
  const send = async (item, status, reason) => {
    try {
      await adminService.reviewVerification(item.id, status, reason);
      fetchData();
    } catch (err) {
      setError(formatApiError(err, "Impossible de traiter la demande"));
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
        <div className="overflow-x-auto rounded-card border border-mist-200 bg-white shadow-soft">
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
                  <td className="px-5 py-3 text-ink-500">
                    {item.contactEmail}
                    <br />
                    {item.contactPhone}
                  </td>
                  <td className="px-5 py-3 text-ink-500">
                    {docs[item.id] ? (
                      docs[item.id].length ? (
                        docs[item.id].map((doc) => (
                          <button
                            key={doc.id}
                            type="button"
                            className="block text-left font-medium text-primary-700 hover:underline"
                            onClick={() =>
                              openProtectedFile(`/company/verification/documents/${doc.id}/download`)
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
                        className="font-medium text-primary-700 hover:underline"
                        onClick={() => showDocuments(item.id)}
                      >
                        Voir les documents
                      </button>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button size="sm" onClick={() => review(item, "VERIFIED")}>
                        Approuver
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => review(item, "REJECTED")}>
                        Refuser
                      </Button>
                    </div>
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
