import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import { Spinner } from "../../components/Loading";
import * as adminService from "../../services/adminService";
import { formatApiError } from "../../utils/formatApiError";

export default function AdminVerifications() {
  const [data, setData] = useState(null); const [state, setState] = useState("loading"); const [error, setError] = useState("");
  const fetchData = () => { setState("loading"); adminService.getVerifications({ status: "PENDING", limit: 20 }).then((result) => { setData(result); setState("success"); }).catch((err) => { setError(formatApiError(err, "Impossible de charger les vérifications")); setState("error"); }); };
  useEffect(fetchData, []);
  const review = async (item, status) => { const reason = status === "REJECTED" ? window.prompt("Motif du refus") : null; if (status === "REJECTED" && !reason) return; try { await adminService.reviewVerification(item.id, status, reason); fetchData(); } catch (err) { setError(formatApiError(err, "Impossible de traiter la demande")); } };
  if (state === "loading") return <div className="flex min-h-[40vh] items-center justify-center"><Spinner size={28} /></div>;
  if (state === "error") return <ErrorState title={error || "Impossible de charger les vérifications"} onRetry={fetchData} />;
  return <div className="flex flex-col gap-6"><div><h1 className="font-display text-2xl font-semibold text-ink-900">Vérifications</h1><p className="mt-1 text-sm text-ink-500">Demandes en attente de revue administrative.</p></div>{!data?.data.length ? <EmptyState icon={CheckCircle2} title="Aucune vérification en attente" /> : <div className="overflow-x-auto rounded-card border border-mist-200 bg-white shadow-soft"><table className="w-full min-w-[800px] text-left text-sm"><thead><tr className="border-b border-mist-200 text-xs uppercase tracking-wide text-ink-400"><th className="px-5 py-3">Entreprise</th><th className="px-5 py-3">Raison sociale</th><th className="px-5 py-3">Contact</th><th className="px-5 py-3">Documents</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody>{data.data.map((item) => <tr key={item.id} className="border-b border-mist-100 last:border-0"><td className="px-5 py-3 font-medium text-ink-900">{item.company?.name || "—"}</td><td className="px-5 py-3 text-ink-600">{item.legalName}</td><td className="px-5 py-3 text-ink-500">{item.contactEmail}<br />{item.contactPhone}</td><td className="px-5 py-3 text-ink-500">En attente</td><td className="px-5 py-3 text-right"><div className="flex justify-end gap-2"><Button size="sm" onClick={() => review(item, "VERIFIED")}>Approuver</Button><Button size="sm" variant="danger" onClick={() => review(item, "REJECTED")}>Refuser</Button></div></td></tr>)}</tbody></table></div>}</div>;
}