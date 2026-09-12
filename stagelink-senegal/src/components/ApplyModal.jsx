import { useState } from "react";
import { X, UploadCloud, FileCheck2 } from "lucide-react";
import Button from "./Button";
import { Field } from "./Input";

export default function ApplyModal({ open, onClose, onSubmit, jobTitle, companyName, loading }) {
  const [cvFile, setCvFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [message, setMessage] = useState("");

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ cvFile, coverLetter, message });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink-900/40 backdrop-blur-sm sm:items-center sm:p-4">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-card bg-white p-6 shadow-lift sm:rounded-card animate-[slideUp_0.18s_ease] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-ink-900">Postuler à cette offre</h3>
            <p className="mt-1 text-sm text-ink-500">
              {jobTitle} · {companyName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-500 hover:bg-mist"
            aria-label="Fermer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-5">
          <Field label="CV" htmlFor="cv-upload" hint="PDF, DOC — 5 Mo maximum">
            <label
              htmlFor="cv-upload"
              className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-mist-200 bg-mist/40 px-4 py-6 text-center transition-colors hover:border-primary-600"
            >
              {cvFile ? (
                <>
                  <FileCheck2 size={22} className="text-primary-600" />
                  <span className="text-sm font-medium text-ink-900">{cvFile.name}</span>
                  <span className="text-xs text-ink-500">Cliquez pour changer de fichier</span>
                </>
              ) : (
                <>
                  <UploadCloud size={22} className="text-ink-300" />
                  <span className="text-sm font-medium text-ink-900">Cliquez pour importer votre CV</span>
                  <span className="text-xs text-ink-500">ou glissez-déposez le fichier ici</span>
                </>
              )}
              <input
                id="cv-upload"
                type="file"
                accept=".pdf,.doc,.docx"
                required
                className="sr-only"
                onChange={(e) => setCvFile(e.target.files?.[0] || null)}
              />
            </label>
          </Field>

          <Field label="Lettre de motivation" htmlFor="cover-letter" hint="Facultatif">
            <textarea
              id="cover-letter"
              rows={4}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Expliquez en quelques lignes votre motivation pour ce stage…"
              className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none transition-colors focus:border-primary-600"
            />
          </Field>

          <Field label="Message au recruteur" htmlFor="message" hint="Facultatif">
            <textarea
              id="message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Un mot pour vous présenter…"
              className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none transition-colors focus:border-primary-600"
            />
          </Field>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" loading={loading}>
            Envoyer ma candidature
          </Button>
        </div>
      </form>
    </div>
  );
}
