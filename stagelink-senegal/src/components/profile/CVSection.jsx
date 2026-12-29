import { useRef, useState } from "react";
import { FileText, Eye, Download, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import SectionCard from "./SectionCard";
import Button from "../Button";
import Modal from "../Modal";
import { formatDate } from "../../utils/format";
import { openProtectedFile } from "../../utils/protectedFile";
import * as studentProfileService from "../../services/studentProfileService";
import { formatApiError } from "../../utils/formatApiError";

const MAX_SIZE_MB = 5;

export default function CVSection({ studentId, cvUrl, cvFileName, cvUploadedAt, canEdit, onChanged, onError }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.type !== "application/pdf") {
      onError("Le fichier doit être au format PDF.");
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      onError(`Le CV ne doit pas dépasser ${MAX_SIZE_MB} Mo.`);
      return;
    }

    setUploading(true);
    try {
      await studentProfileService.uploadCv(studentId, file);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible d'envoyer votre CV."));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await studentProfileService.deleteCv(studentId);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible de supprimer votre CV."));
    } finally {
      setConfirmDelete(false);
    }
  };

  return (
    <SectionCard icon={FileText} title="Mon CV" canEdit={false} isEmpty={false}>
      {cvUrl ? (
        <div className="flex items-center gap-4 rounded-xl border border-mist-200 p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
            <FileText size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-ink-900">{cvFileName || "CV.pdf"}</p>
            <p className="text-xs text-ink-500">Ajouté le {formatDate(cvUploadedAt)}</p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-ink-500">Vous n'avez pas encore ajouté de CV.</p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {cvUrl && (
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={Eye}
              onClick={() =>
                openProtectedFile(`/students/${studentId}/cv`, {
                  onError: (err) => onError(formatApiError(err, "Impossible d'ouvrir votre CV.")),
                })
              }
            >
              Voir
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={Download}
              onClick={() =>
                openProtectedFile(`/students/${studentId}/cv`, {
                  download: cvFileName || "CV.pdf",
                  onError: (err) => onError(formatApiError(err, "Impossible de télécharger votre CV.")),
                })
              }
            >
              Télécharger
            </Button>
          </>
        )}
        {canEdit && (
          <>
            <Button variant="secondary" size="sm" icon={cvUrl ? RefreshCw : UploadCloud} loading={uploading} onClick={() => inputRef.current?.click()}>
              {cvUrl ? "Remplacer" : "Ajouter mon CV"}
            </Button>
            {cvUrl && (
              <Button variant="danger" size="sm" icon={Trash2} onClick={() => setConfirmDelete(true)}>
                Supprimer
              </Button>
            )}
            <input ref={inputRef} type="file" accept="application/pdf" className="hidden" onChange={handleFileChange} />
          </>
        )}
      </div>

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Supprimer votre CV ?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>Annuler</Button>
            <Button variant="danger" onClick={handleDelete}>Supprimer</Button>
          </>
        }
      >
        Vous pourrez en ajouter un nouveau à tout moment.
      </Modal>
    </SectionCard>
  );
}
