import { useState, useEffect, useRef } from "react";
import {
  CheckCircle2, Clock, AlertCircle, ShieldCheck, UploadCloud,
  FileText, Trash2, Download, Send
} from "lucide-react";
import { Field, Input, Select } from "../../components/Input";
import Button from "../../components/Button";
import Toast from "../../components/Toast";
import { PageSkeleton } from "../../components/Loading";
import ErrorState from "../../components/ErrorState";
import { useToast } from "../../hooks/useToast";
import { VERIFICATION_DOC_TYPES } from "../../data/constants";
import { openProtectedFile } from "../../utils/protectedFile";
import * as companyService from "../../services/companyService";
import { formatApiError } from "../../utils/formatApiError";

export default function CompanyVerification() {
  const fileInputRef = useRef(null);
  const { toast, showToast, clearToast } = useToast();

  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [selectedDocType, setSelectedDocType] = useState("REGISTRATION_DOCUMENT");

  // Verification request form state
  const [form, setForm] = useState({
    legalName: "",
    registrationNumber: "",
    taxId: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
  });

  const fetchVerificationStatus = async () => {
    try {
      setLoading(true);
      setLoadError("");
      const data = await companyService.getVerification();
      setStatusData(data);

      if (data.latestRequest) {
        setForm({
          legalName: data.latestRequest.legalName || "",
          registrationNumber: data.latestRequest.registrationNumber || "",
          taxId: data.latestRequest.taxId || "",
          contactEmail: data.latestRequest.contactEmail || "",
          contactPhone: data.latestRequest.contactPhone || "",
          address: data.latestRequest.address || "",
        });
      }
    } catch (err) {
      setLoadError(formatApiError(err, "Impossible de charger l'état de vérification"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerificationStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type)) {
      showToast("Format non supporté. Veuillez choisir un fichier PDF, JPG ou PNG.", "error");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast("Le document ne doit pas dépasser 10 Mo.", "error");
      return;
    }

    setUploadingDoc(true);
    try {
      await companyService.uploadVerificationDoc(file, selectedDocType);
      showToast("Document justificatif déposé avec succès.");
      await fetchVerificationStatus();
    } catch (err) {
      showToast(formatApiError(err, "Erreur lors du dépôt du fichier"), "error");
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleDeleteDoc = async (docId) => {
    try {
      await companyService.deleteVerificationDoc(docId);
      showToast("Document supprimé.");
      await fetchVerificationStatus();
    } catch (err) {
      showToast(formatApiError(err, "Impossible de supprimer ce document"), "error");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.legalName || !form.contactEmail || !form.contactPhone) {
      showToast("Veuillez remplir les informations obligatoires.", "error");
      return;
    }

    if (!statusData?.documents || statusData.documents.length === 0) {
      showToast("Veuillez joindre au moins un document justificatif officiel.", "error");
      return;
    }

    setSubmitting(true);
    try {
      await companyService.submitVerification(form);
      showToast("Votre demande de vérification a été envoyée avec succès !");
      await fetchVerificationStatus();
    } catch (err) {
      showToast(formatApiError(err, "Erreur lors de la soumission de la demande"), "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PageSkeleton />
    );
  }

  if (loadError || !statusData) {
    return (
      <ErrorState
        title="Impossible de charger l'état de vérification"
        description={loadError || "Aucune information de vérification n'a été retournée."}
        onRetry={fetchVerificationStatus}
      />
    );
  }

  const currentStatus = statusData?.verificationStatus || "UNVERIFIED";

  return (
    <div className="mx-auto max-w-4xl flex flex-col gap-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900">Vérification de l'entreprise</h1>
        <p className="mt-1 text-sm text-ink-500">
          Faites certifier votre structure pour obtenir le badge de confiance officiel et attirer les meilleurs profils.
        </p>
      </div>

      {/* Verification Status Banner */}
      {currentStatus === "VERIFIED" && (
        <div className="rounded-2xl border border-primary-200 bg-primary-50/70 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-sm">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold text-primary-900">Entreprise vérifiée</h2>
                <span className="rounded-full bg-primary-200/60 px-2.5 py-0.5 text-xs font-semibold text-primary-800">
                  Officiel
                </span>
              </div>
              <p className="mt-1 text-sm text-primary-800 leading-relaxed">
                Votre entreprise a fait l'objet d'une vérification complète par l'équipe StageLink. Le badge
                <span className="font-semibold"> « ✓ Entreprise vérifiée » </span>
                est désormais affiché sur votre profil, vos offres de stage et dans les résultats de recherche.
              </p>
              {statusData.verifiedAt && (
                <p className="mt-2 text-xs text-primary-700">
                  Vérifiée le {new Date(statusData.verifiedAt).toLocaleDateString("fr-FR")}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {currentStatus === "PENDING" && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-sm">
              <Clock size={24} />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-amber-900">Vérification en cours d'examen</h2>
              <p className="mt-1 text-sm text-amber-800 leading-relaxed">
                Votre demande de vérification a bien été reçue. Notre équipe examine actuellement vos pièces justificatives.
                Vous recevrez une notification lorsque son examen sera terminé.
              </p>
            </div>
          </div>
        </div>
      )}

      {currentStatus === "REJECTED" && (
        <div className="rounded-2xl border border-red-200 bg-red-50/70 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-600 text-white shadow-sm">
              <AlertCircle size={24} />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-red-900">Demande de vérification refusée</h2>
              <p className="mt-1 text-sm text-red-800 leading-relaxed">
                Votre demande précédente n'a pas pu être validée pour le motif suivant :
              </p>
              {statusData.rejectionReason && (
                <div className="mt-2 rounded-xl bg-white/80 p-3 text-sm font-medium text-red-950 border border-red-200">
                  « {statusData.rejectionReason} »
                </div>
              )}
              <p className="mt-2 text-xs text-red-700">
                Vous pouvez mettre à jour vos informations et déposer de nouvelles pièces ci-dessous.
              </p>
            </div>
          </div>
        </div>
      )}

      {currentStatus === "UNVERIFIED" && (
        <div className="rounded-2xl border border-mist-200 bg-white p-6 shadow-soft">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mist-100 text-primary-700">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-ink-900">Pourquoi faire vérifier votre entreprise ?</h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs text-ink-600">
                <div className="rounded-xl border border-mist-200 bg-mist-50/60 p-3">
                  <p className="font-semibold text-ink-900">Crédibilité maximale</p>
                  <p className="mt-1 text-ink-500">Rassurez les candidats et leurs universités sur la légitimité de vos stages.</p>
                </div>
                <div className="rounded-xl border border-mist-200 bg-mist-50/60 p-3">
                  <p className="font-semibold text-ink-900">Mise en avant</p>
                  <p className="mt-1 text-ink-500">Bénéficiez du badge officiel visible partout sur la plateforme.</p>
                </div>
                <div className="rounded-xl border border-mist-200 bg-mist-50/60 p-3">
                  <p className="font-semibold text-ink-900">Candidatures qualifiées</p>
                  <p className="mt-1 text-ink-500">La vérification renforce la confiance des candidats lorsqu'ils consultent votre profil.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Submission Form (Disabled if VERIFIED or PENDING) */}
      {currentStatus !== "VERIFIED" && currentStatus !== "PENDING" && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-8">
          {/* Legal Information */}
          <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
            <h2 className="font-display text-base font-semibold text-ink-900">1. Informations légales de l'entreprise</h2>
            <p className="mt-1 text-xs text-ink-500">Renseignez les données administratives officielles de votre structure.</p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Raison sociale légale">
                <Input
                  required
                  value={form.legalName}
                  onChange={(e) => setForm({ ...form, legalName: e.target.value })}
                  placeholder="Ex : Sonatel SA, Dakar Solutions SARL"
                />
              </Field>
              <Field label="Numéro d'enregistrement (NINEA / RCCM)" hint="Selon votre pays d'implantation">
                <Input
                  value={form.registrationNumber}
                  onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
                  placeholder="Ex : SN.DKR.2020.B.1234"
                />
              </Field>
              <Field label="Email professionnel officiel">
                <Input
                  type="email"
                  required
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                  placeholder="contact@entreprise.sn"
                />
              </Field>
              <Field label="Téléphone officiel">
                <Input
                  type="tel"
                  required
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  placeholder="+221 33 ..."
                />
              </Field>
            </div>

            <div className="mt-4">
              <Field label="Adresse du siège social">
                <Input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Ex : Boulevard de la République, Dakar"
                />
              </Field>
            </div>
          </div>

          {/* Documents Section */}
          <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-ink-900">2. Pièces justificatives confidentielles</h2>
                <p className="mt-1 text-xs text-ink-500">
                  Ces documents sont strictement confidentiels et ne seront jamais exposés au public.
                </p>
              </div>
            </div>

            {/* Upload form */}
            <div className="mt-6 rounded-xl border border-dashed border-mist-300 bg-mist-50/50 p-6">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-full sm:w-64">
                  <Select
                    value={selectedDocType}
                    onChange={(e) => setSelectedDocType(e.target.value)}
                  >
                    {Object.entries(VERIFICATION_DOC_TYPES).map(([k, label]) => (
                      <option key={k} value={k}>{label}</option>
                    ))}
                  </Select>
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  icon={UploadCloud}
                  onClick={() => fileInputRef.current?.click()}
                  loading={uploadingDoc}
                  className="w-full sm:w-auto"
                >
                  Téléverser un document
                </Button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>
              <p className="mt-2 text-xs text-ink-400">Formats acceptés : PDF, JPG, PNG. Taille maximale : 10 Mo.</p>
            </div>

            {/* Uploaded Documents List */}
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                Documents joints ({statusData?.documents?.length || 0})
              </p>

              {(!statusData?.documents || statusData.documents.length === 0) ? (
                <div className="mt-3 rounded-xl border border-mist-200 p-4 text-center text-xs text-ink-400">
                  Aucun document joint pour le moment. Veuillez téléverser un justificatif ci-dessus.
                </div>
              ) : (
                <div className="mt-3 flex flex-col gap-2">
                  {statusData.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between rounded-xl border border-mist-200 bg-white p-3 shadow-soft"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
                          <FileText size={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink-900">{doc.fileName}</p>
                          <p className="text-xs text-ink-400">
                            {VERIFICATION_DOC_TYPES[doc.type] || doc.type} • {(doc.fileSize / 1024).toFixed(0)} Ko
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            openProtectedFile(`/company/verification/documents/${doc.id}/download`, {
                              onError: (err) => showToast(formatApiError(err, "Impossible d'ouvrir ce document"), "error"),
                            })
                          }
                          className="flex items-center gap-1 text-xs font-medium text-primary-700 hover:underline"
                        >
                          <Download size={13} /> Voir
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDoc(doc.id)}
                          className="text-ink-400 hover:text-danger-600"
                          title="Supprimer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex justify-end">
            <Button
              type="submit"
              size="lg"
              icon={Send}
              loading={submitting}
              disabled={!statusData?.documents || statusData.documents.length === 0}
            >
              Envoyer la demande de vérification
            </Button>
          </div>
        </form>
      )}

      {/* If already submitted or verified, display documents in read-only mode */}
      {(currentStatus === "VERIFIED" || currentStatus === "PENDING") && statusData?.documents && statusData.documents.length > 0 && (
        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
          <h2 className="font-display text-base font-semibold text-ink-900">Documents justificatifs déposés</h2>
          <div className="mt-4 flex flex-col gap-2">
            {statusData.documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between rounded-xl border border-mist-200 bg-mist-50/50 p-3"
              >
                <div className="flex items-center gap-3">
                  <FileText size={18} className="text-primary-700" />
                  <div>
                    <p className="text-sm font-medium text-ink-900">{doc.fileName}</p>
                    <p className="text-xs text-ink-400">{VERIFICATION_DOC_TYPES[doc.type] || doc.type}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openProtectedFile(`/company/verification/documents/${doc.id}/download`, {
                      onError: (err) => showToast(formatApiError(err, "Impossible d'ouvrir ce document"), "error"),
                    })
                  }
                  className="flex items-center gap-1 text-xs font-medium text-primary-700 hover:underline"
                >
                  <Download size={13} /> Télécharger
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
