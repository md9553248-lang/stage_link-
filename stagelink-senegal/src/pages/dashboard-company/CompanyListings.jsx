import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Eye, Pencil, Trash2, Sparkles } from "lucide-react";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import Toast from "../../components/Toast";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import { PageSkeleton } from "../../components/Loading";
import { useToast } from "../../hooks/useToast";
import { formatDate } from "../../utils/format";
import * as internshipService from "../../services/internshipService";
import { formatApiError } from "../../utils/formatApiError";

const STATUS_LABEL = { DRAFT: "Brouillon", PUBLISHED: "Active", CLOSED: "Clôturée" };
const STATUS_TONE = { DRAFT: "neutral", PUBLISHED: "success", CLOSED: "danger" };

export default function CompanyListings() {
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState("loading");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { toast, showToast, clearToast } = useToast();

  const fetchJobs = () => {
    setStatus("loading");
    internshipService
      .listMine()
      .then((data) => {
        setJobs(data);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(fetchJobs, []);

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await internshipService.remove(toDelete.id);
      setJobs((prev) => prev.filter((j) => j.id !== toDelete.id));
      showToast("Offre supprimée avec succès.");
    } catch (err) {
      showToast(formatApiError(err, "Impossible de supprimer cette offre."), "error");
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-900">Mes offres</h2>
          <p className="mt-1 text-sm text-ink-500">Gérez vos offres de stage publiées.</p>
        </div>
        <Button as={Link} to="/dashboard/entreprise/publier" icon={Plus}>Publier une offre</Button>
      </div>

      {status === "loading" && (
        <PageSkeleton />
      )}

      {status === "error" && (
        <div className="mt-6"><ErrorState title="Impossible de charger vos offres" onRetry={fetchJobs} /></div>
      )}

      {status === "success" && jobs.length === 0 && (
        <div className="mt-6">
          <EmptyState
            title="Aucune offre publiée pour le moment"
            description="Créez votre première offre pour commencer à recevoir des candidatures."
            action={<Button as={Link} to="/dashboard/entreprise/publier" icon={Plus}>Publier une offre</Button>}
          />
        </div>
      )}

      {status === "success" && jobs.length > 0 && (
        <>
          <div className="mt-6 flex flex-col gap-3 sm:hidden">
            {jobs.map((job) => (
              <article key={job.id} className="rounded-card border border-mist-200 bg-white p-4 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-medium text-ink-900">{job.title}</h3>
                    <p className="mt-1 text-sm text-ink-500">{job.domain}</p>
                  </div>
                  <Badge tone={STATUS_TONE[job.status]}>{STATUS_LABEL[job.status]}</Badge>
                </div>
                <p className="mt-2 text-xs text-ink-400">Publiée le {formatDate(job.createdAt)}</p>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-mist-200 pt-3">
                  <OfferActions job={job} onDelete={setToDelete} />
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 hidden overflow-hidden rounded-card border border-mist-200 bg-white shadow-soft sm:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-mist-200 text-xs uppercase tracking-wide text-ink-300">
                <th className="px-5 py-3 font-medium">Offre</th>
                <th className="hidden px-5 py-3 font-medium sm:table-cell">Domaine</th>
                <th className="hidden px-5 py-3 font-medium md:table-cell">Publiée</th>
                <th className="px-5 py-3 font-medium">Statut</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id} className="border-b border-mist-200 last:border-0">
                  <td className="px-5 py-3.5 font-medium text-ink-900">{job.title}</td>
                  <td className="hidden px-5 py-3.5 text-ink-500 sm:table-cell">{job.domain}</td>
                  <td className="hidden px-5 py-3.5 text-ink-500 md:table-cell">{formatDate(job.createdAt)}</td>
                  <td className="px-5 py-3.5"><Badge tone={STATUS_TONE[job.status]}>{STATUS_LABEL[job.status]}</Badge></td>
                  <td className="px-5 py-3.5">
                    <OfferActions job={job} onDelete={setToDelete} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
            </div>
          </>
      )}

      <Modal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Supprimer cette offre ?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setToDelete(null)}>Annuler</Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>Supprimer</Button>
          </>
        }
      >
        Voulez-vous vraiment supprimer <span className="font-medium text-ink-900">{toDelete?.title}</span> ?
        Cette action est irréversible.
      </Modal>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}

function OfferActions({ job, onDelete }) {
  return (
    <>
      <Link to={`/stages/${job.id}`} className="flex h-8 w-8 items-center justify-center rounded-full text-ink-500 hover:bg-mist" aria-label="Voir l'offre">
        <Eye size={15} />
      </Link>
      <Link to={`/dashboard/entreprise/offres/${job.id}/candidats-recommandes`} className="flex h-8 w-8 items-center justify-center rounded-full text-ink-500 hover:bg-mist" aria-label="Candidats recommandés">
        <Sparkles size={15} />
      </Link>
      <Link to={`/dashboard/entreprise/offres/${job.id}/modifier`} className="flex h-8 w-8 items-center justify-center rounded-full text-ink-500 hover:bg-mist" aria-label="Modifier l'offre">
        <Pencil size={15} />
      </Link>
      <button
        type="button"
        onClick={() => onDelete(job)}
        className="flex h-8 w-8 items-center justify-center rounded-full text-ink-500 hover:bg-danger-100 hover:text-danger-500"
        aria-label="Supprimer l'offre"
      >
        <Trash2 size={15} />
      </button>
    </>
  );
}
