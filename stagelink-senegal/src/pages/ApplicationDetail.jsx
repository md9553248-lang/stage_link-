import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ChevronLeft, MapPin, Clock, Mail, User, Download, Check, X, Undo2,
  Eye, CalendarClock, CalendarCheck, CalendarX, Video, Phone, Building2,
  MessageSquare, ExternalLink, FileBadge2, Ban } from "lucide-react";
import Badge from "../components/Badge";
import StatusBadge from "../components/StatusBadge";
import Button from "../components/Button";
import Modal from "../components/Modal";
import MatchScore from "../components/MatchScore";
import ApplicationTimeline from "../components/ApplicationTimeline";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import Toast from "../components/Toast";
import { PageSkeleton } from "../components/Loading";
import { Field, Input, Select } from "../components/Input";
import { formatDate } from "../utils/format";
import { assetUrl } from "../utils/apiMappers";
import { openProtectedFile } from "../utils/protectedFile";
import { APPLICATION_TYPE_LABELS, REJECTION_REASONS, INTERVIEW_MODE_LABELS } from "../data/constants";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../hooks/useToast";
import { formatApiError } from "../utils/formatApiError";
import * as applicationService from "../services/applicationService";
import * as companyService from "../services/companyService";
import * as certificateService from "../services/certificateService";

const INTERVIEW_MODE_ICON = { PRESENTIEL: Building2, VISIOCONFERENCE: Video, TELEPHONE: Phone };
const WRITABLE_COMPANY_ROLES = ["OWNER", "ADMIN", "RECRUITER"];

function isPublishedPortfolio(value) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export default function ApplicationDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast, showToast, clearToast } = useToast();

  const [application, setApplication] = useState(null);
  const [companyRole, setCompanyRole] = useState(null);
  const [companyVerificationStatus, setCompanyVerificationStatus] = useState(null);
  const [status, setStatus] = useState("loading");
  const [confirmAction, setConfirmAction] = useState(null); // "accept" | "reject" | "withdraw"
  const [rejectReason, setRejectReason] = useState("");
  const [interviewOpen, setInterviewOpen] = useState(false);
  const [interviewForm, setInterviewForm] = useState({ date: "", time: "", mode: "VISIOCONFERENCE", location: "", message: "" });
  const [acting, setActing] = useState(false);
  const [noteContent, setNoteContent] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [certificates, setCertificates] = useState([]);
  const [certificatesLoading, setCertificatesLoading] = useState(false);
  const [certificatesError, setCertificatesError] = useState("");
  const [certificateDates, setCertificateDates] = useState({ startDate: "", endDate: "" });
  const [revokingCertificate, setRevokingCertificate] = useState(null);
  const [revocationReason, setRevocationReason] = useState("");

  const fetchCertificates = useCallback(() => {
    setCertificatesLoading(true);
    setCertificatesError("");
    certificateService
      .listForApplication(id)
      .then(setCertificates)
      .catch((err) => setCertificatesError(formatApiError(err, "Impossible de charger les attestations.")))
      .finally(() => setCertificatesLoading(false));
  }, [id]);

  const fetchApplication = () => {
    setStatus("loading");
    Promise.all([
      applicationService.getById(id),
      user?.role === "COMPANY" ? companyService.getMyProfile() : Promise.resolve(null),
    ])
      .then(([data, companyProfile]) => {
        setApplication(data);
        setCompanyRole(companyProfile?.companyRole || null);
        setCompanyVerificationStatus(companyProfile?.verificationStatus || null);
        setStatus("success");
        if (data.status === "ACCEPTED" && ["COMPANY", "STUDENT"].includes(user?.role)) {
          fetchCertificates();
        } else {
          setCertificates([]);
          setCertificatesLoading(false);
          setCertificatesError("");
        }
      })
      .catch((err) => setStatus(err.status === 404 ? "notfound" : "error"));
  };

  useEffect(fetchApplication, [id, user?.role, fetchCertificates]);

  const isCompanyView = user?.role === "COMPANY";
  const isStudentView = user?.role === "STUDENT";

  const runAction = async (action) => {
    setActing(true);
    try {
      if (action === "accept") await applicationService.accept(id);
      if (action === "reject") await applicationService.reject(id, rejectReason || undefined);
      if (action === "withdraw") await applicationService.withdraw(id);
      showToast(
        action === "accept" ? "Demande acceptée." : action === "reject" ? "Demande refusée." : "Candidature retirée."
      );
      setConfirmAction(null);
      setRejectReason("");
      fetchApplication();
    } catch (err) {
      showToast(formatApiError(err, "Une erreur est survenue."), "error");
    } finally {
      setActing(false);
    }
  };

  const handleMarkViewed = async () => {
    try {
      await applicationService.markViewed(id);
      fetchApplication();
    } catch (err) {
      showToast(formatApiError(err, "Impossible de marquer comme consultée."), "error");
    }
  };

  const handleAddNote = async (event) => {
    event.preventDefault();
    if (!noteContent.trim()) return;
    setSavingNote(true);
    try {
      await applicationService.addInternalNote(id, noteContent);
      setNoteContent("");
      showToast("Note interne ajoutée.");
      fetchApplication();
    } catch (err) {
      showToast(formatApiError(err, "Impossible d'ajouter cette note."), "error");
    } finally {
      setSavingNote(false);
    }
  };

  const handleProposeInterview = async () => {
    setActing(true);
    try {
      await applicationService.proposeInterview(id, interviewForm);
      showToast("Entretien proposé à l'étudiant.");
      setInterviewOpen(false);
      fetchApplication();
    } catch (err) {
      showToast(formatApiError(err, "Impossible de proposer cet entretien."), "error");
    } finally {
      setActing(false);
    }
  };

  const respondInterview = async (accepted) => {
    setActing(true);
    try {
      await applicationService.respondToInterview(id, accepted);
      showToast(accepted ? "Entretien confirmé." : "Entretien refusé.");
      fetchApplication();
    } catch (err) {
      showToast(formatApiError(err, "Une erreur est survenue."), "error");
    } finally {
      setActing(false);
    }
  };

  const handleIssueCertificate = async (event) => {
    event.preventDefault();
    setActing(true);
    try {
      await certificateService.issueForApplication(id, certificateDates);
      showToast("Attestation délivrée.");
      setCertificateDates({ startDate: "", endDate: "" });
      fetchCertificates();
    } catch (err) {
      showToast(formatApiError(err, "Impossible de délivrer cette attestation."), "error");
    } finally {
      setActing(false);
    }
  };

  const handleRevokeCertificate = async () => {
    if (!revokingCertificate) return;
    setActing(true);
    try {
      await certificateService.revoke(revokingCertificate.id, revocationReason);
      showToast("Attestation révoquée.");
      setRevokingCertificate(null);
      setRevocationReason("");
      fetchCertificates();
    } catch (err) {
      showToast(formatApiError(err, "Impossible de révoquer cette attestation."), "error");
    } finally {
      setActing(false);
    }
  };

  const handleCertificatePdf = (certificate) =>
    openProtectedFile(certificateService.getPdfPath(certificate.id), {
      download: `attestation-stage-${certificate.publicId}.pdf`,
      onError: (err) => showToast(formatApiError(err, "Impossible de télécharger l'attestation."), "error"),
    });

  if (status === "loading") {
    return (
      <PageSkeleton />
    );
  }

  if (status === "notfound") {
    return (
      <div className="container-page py-16">
        <EmptyState title="Candidature introuvable" action={<Button as={Link} to="/">Retour à l'accueil</Button>} />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="container-page py-16">
        <ErrorState title="Impossible de charger cette candidature" onRetry={fetchApplication} />
      </div>
    );
  }

  const isSpontaneous = application.type === "SPONTANEOUS_REQUEST";
  const company = application.company || application.internship?.company;
  const title = isSpontaneous
    ? application.desiredPosition || "Demande spontanée"
    : application.internship?.title || "Offre supprimée";
  const backTo = isCompanyView ? "/dashboard/entreprise/candidatures" : "/dashboard/etudiant/candidatures";
  const isClosed = ["ACCEPTED", "REJECTED", "WITHDRAWN"].includes(application.status);
  const canManage = isCompanyView
    && WRITABLE_COMPANY_ROLES.includes(companyRole)
    && application.status !== "WITHDRAWN";
  const canWithdraw = isStudentView && !isClosed;
  const hasInterview = !!application.interviewDate || !!application.interviewResponse;
  const activeCertificate = certificates.find((certificate) => !certificate.revokedAt);
  const canIssueCertificate = canManage && companyVerificationStatus === "VERIFIED";
  const InterviewIcon = INTERVIEW_MODE_ICON[application.interviewMode] || CalendarClock;

  return (
    <div className="container-page py-8 sm:py-12">
      {["STUDENT", "COMPANY"].includes(user?.role) && (
        <Button as={Link} to={`/messages/${application.id}`} variant="secondary" size="sm" icon={MessageSquare} className="float-right">
          {application.status === "WITHDRAWN" ? "Voir les messages" : "Envoyer un message"}
        </Button>
      )}
      <Link to={backTo} className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-primary-700">
        <ChevronLeft size={15} /> Retour
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-6">
          <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                {company?.logoUrl ? (
                  <img src={assetUrl(company.logoUrl)} alt={company.name} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                ) : (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-700 text-sm font-semibold text-white">
                    {(company?.name || "?").slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div>
                  {isSpontaneous && <Badge tone="accent">📩 Demande spontanée</Badge>}
                  <h1 className="mt-1 font-display text-2xl font-semibold text-ink-900">{title}</h1>
                  <p className="mt-0.5 text-sm font-medium text-ink-500">{company?.name || "Entreprise"}</p>
                </div>
              </div>
              <StatusBadge status={application.status} />
            </div>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-y border-mist-200 py-5 text-sm text-ink-700">
              {(application.internship?.region || company?.location) && (
                <span className="flex items-center gap-1.5"><MapPin size={15} className="text-ink-300" /> {application.internship?.region || company?.location}</span>
              )}
              {(isSpontaneous ? application.desiredDuration : application.internship?.duration) && (
                <span className="flex items-center gap-1.5"><Clock size={15} className="text-ink-300" /> {isSpontaneous ? application.desiredDuration : application.internship.duration}</span>
              )}
              <span className="flex items-center gap-1.5"><Mail size={15} className="text-ink-300" /> {formatDate(application.createdAt)}</span>
              <Badge tone="neutral">{APPLICATION_TYPE_LABELS[application.type]}</Badge>
            </div>

            {isSpontaneous && (
              <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {application.desiredDomain && <p className="text-sm text-ink-500"><span className="font-medium text-ink-900">Domaine :</span> {application.desiredDomain}</p>}
                {application.desiredType && <p className="text-sm text-ink-500"><span className="font-medium text-ink-900">Type :</span> {application.desiredType}</p>}
                {application.desiredWorkMode && <p className="text-sm text-ink-500"><span className="font-medium text-ink-900">Mode :</span> {application.desiredWorkMode}</p>}
                {application.desiredStartDate && <p className="text-sm text-ink-500"><span className="font-medium text-ink-900">Début souhaité :</span> {formatDate(application.desiredStartDate)}</p>}
              </section>
            )}

            {application.message && (
              <section className="mt-6">
                <h2 className="font-display text-base font-semibold text-ink-900">Message</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{application.message}</p>
              </section>
            )}

            {application.coverLetter && (
              <section className="mt-6">
                <h2 className="font-display text-base font-semibold text-ink-900">Lettre de motivation</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{application.coverLetter}</p>
              </section>
            )}

            {application.status === "REJECTED" && application.rejectionReason && (
              <section className="mt-6 rounded-xl bg-danger-100 px-4 py-3 text-sm text-danger-500">
                Motif du refus : {application.rejectionReason}
              </section>
            )}
          </div>

          {hasInterview && (
            <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
              <h2 className="mb-4 flex items-center gap-2 font-display text-base font-semibold text-ink-900">
                <InterviewIcon size={17} className="text-primary-700" /> Entretien proposé
              </h2>
              <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                {application.interviewDate && <p><span className="font-medium text-ink-900">Date :</span> {formatDate(application.interviewDate)}</p>}
                {application.interviewTime && <p><span className="font-medium text-ink-900">Heure :</span> {application.interviewTime}</p>}
                {application.interviewMode && <p><span className="font-medium text-ink-900">Mode :</span> {INTERVIEW_MODE_LABELS[application.interviewMode] || application.interviewMode}</p>}
                {application.interviewLocation && <p><span className="font-medium text-ink-900">Lieu / lien :</span> {application.interviewLocation}</p>}
              </div>
              {application.interviewMessage && <p className="mt-3 text-sm text-ink-500">{application.interviewMessage}</p>}

              {application.interviewResponse && (
                <div className="mt-4">
                  {application.interviewResponse === "PENDING" ? (
                    <Badge tone="accent">En attente de votre réponse</Badge>
                  ) : application.interviewResponse === "ACCEPTED" ? (
                    <Badge tone="success">Accepté par l'étudiant</Badge>
                  ) : (
                    <Badge tone="danger">Refusé par l'étudiant</Badge>
                  )}
                </div>
              )}

              {isStudentView && application.interviewResponse === "PENDING" && (
                <div className="mt-5 flex gap-2">
                  <Button icon={CalendarCheck} loading={acting} onClick={() => respondInterview(true)}>Accepter</Button>
                  <Button variant="danger" icon={CalendarX} loading={acting} onClick={() => respondInterview(false)}>Refuser</Button>
                </div>
              )}
            </div>
          )}

          {application.matchScore != null && (
            <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
              <h2 className="mb-4 font-display text-base font-semibold text-ink-900">Score de compatibilité</h2>
              <MatchScore
                score={application.matchScore}
                breakdown={application.matchBreakdown}
                strengths={application.matchStrengths}
                missing={application.matchMissing}
                defaultExpanded
                size="lg"
              />
            </div>
          )}

          <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
            <h2 className="mb-4 font-display text-base font-semibold text-ink-900">Historique</h2>
            <ApplicationTimeline history={application.statusHistory} showActor={isCompanyView || isStudentView} />
          </div>

          {isCompanyView && (
            <section className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
              <h2 className="mb-4 font-display text-base font-semibold text-ink-900">Notes internes</h2>
              <div className="flex flex-col gap-3">
                {(application.internalNotes || []).map((note) => (
                  <article key={note.id} className="rounded-xl bg-mist/60 p-3">
                    <p className="whitespace-pre-wrap text-sm text-ink-800">{note.content}</p>
                    <p className="mt-2 text-xs text-ink-400">
                      {note.author?.email || "Équipe entreprise"} · {new Date(note.createdAt).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </article>
                ))}
                {(application.internalNotes || []).length === 0 && (
                  <p className="text-sm text-ink-500">Aucune note interne pour le moment.</p>
                )}
              </div>
              {canManage && (
                <form onSubmit={handleAddNote} className="mt-4 flex flex-col gap-3">
                  <label htmlFor="internal-application-note" className="text-sm font-medium text-ink-800">Ajouter une note pour l’équipe</label>
                  <textarea
                    id="internal-application-note"
                    value={noteContent}
                    onChange={(event) => setNoteContent(event.target.value)}
                    maxLength={2000}
                    rows={3}
                    className="w-full rounded-xl border border-mist-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-primary-500"
                  />
                  <Button type="submit" loading={savingNote} disabled={!noteContent.trim()}>Ajouter la note</Button>
                </form>
              )}
              {!canManage && <p className="mt-3 text-xs text-ink-400">Consultation uniquement</p>}
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-4">
          {isCompanyView && application.student && (
            <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-700 text-sm font-semibold text-white">
                  {(application.student.firstName?.[0] || "") + (application.student.lastName?.[0] || "")}
                </span>
                <div>
                  <p className="font-medium text-ink-900">{application.student.firstName} {application.student.lastName}</p>
                  <p className="text-xs text-ink-500">{application.student.program || application.student.school}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <Button as="a" href={`/etudiants/${application.studentId}`} target="_blank" rel="noreferrer" variant="secondary" size="sm" icon={User}>
                  Voir le profil
                </Button>
                {(application.cvUrl || application.student.cvUrl) && application.status !== "WITHDRAWN" && (
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={Download}
                    onClick={() =>
                      openProtectedFile(`/applications/${application.id}/cv`, {
                        onError: (err) => showToast(formatApiError(err, "Impossible d'ouvrir le CV du candidat."), "error"),
                      })
                    }
                  >
                    Voir le CV
                  </Button>
                )}
                {isPublishedPortfolio(application.student.portfolioUrl) && (
                  <Button
                    as="a"
                    href={application.student.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="secondary"
                    size="sm"
                    icon={ExternalLink}
                  >
                    Voir le portfolio
                  </Button>
                )}
              </div>
            </div>
          )}

          {canManage && (
            <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
              <h3 className="mb-3 font-display text-sm font-semibold text-ink-900">Actions</h3>
              <div className="flex flex-col gap-2">
                {!application.viewedAt && (
                  <Button variant="secondary" icon={Eye} onClick={handleMarkViewed}>Marquer comme consultée</Button>
                )}
                {!isClosed && (
                  <Button variant="secondary" icon={CalendarClock} onClick={() => setInterviewOpen(true)}>
                    Proposer un entretien
                  </Button>
                )}
                {!isClosed && (
                  <Button icon={Check} onClick={() => setConfirmAction("accept")}>Accepter</Button>
                )}
                {!isClosed && (
                  <Button variant="danger" icon={X} onClick={() => setConfirmAction("reject")}>Refuser</Button>
                )}
              </div>
            </div>
          )}

          {canWithdraw && (
            <Button variant="secondary" icon={Undo2} onClick={() => setConfirmAction("withdraw")}>
              Retirer ma demande
            </Button>
          )}

          {application.status === "ACCEPTED" && (isCompanyView || isStudentView) && (
            <>
              <div className="rounded-card border border-primary-100 bg-primary-50 p-5 text-center">
                <p className="text-sm font-medium text-primary-700">🎉 Candidature acceptée</p>
              </div>
              <section className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
                <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-ink-900">
                  <FileBadge2 size={18} className="text-primary-700" />
                  Attestation de stage
                </h3>
                {certificatesLoading && <p className="mt-3 text-sm text-ink-500">Chargement des attestations…</p>}
                {certificatesError && (
                  <div className="mt-3">
                    <ErrorState title={certificatesError} onRetry={fetchCertificates} />
                  </div>
                )}
                {!certificatesLoading && !certificatesError && (
                  <div className="mt-3 flex flex-col gap-3">
                    {certificates.map((certificate) => {
                      const isValid = !certificate.revokedAt;
                      return (
                        <article key={certificate.id} className="rounded-xl border border-mist-200 p-3">
                          <div className="flex items-center justify-between gap-2">
                            <Badge tone={isValid ? "success" : "danger"}>
                              {isValid ? "Valide" : "Révoquée"}
                            </Badge>
                            <span className="text-xs text-ink-400">{formatDate(certificate.issuedAt)}</span>
                          </div>
                          <p className="mt-2 break-all font-mono text-xs text-ink-600">{certificate.publicId}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={Download}
                              onClick={() => handleCertificatePdf(certificate)}
                            >
                              Télécharger le PDF
                            </Button>
                            <Button
                              as={Link}
                              to={`/verifier-attestation/${certificate.publicId}`}
                              variant="secondary"
                              size="sm"
                              icon={ExternalLink}
                            >
                              Vérifier
                            </Button>
                            {isValid && canManage && (
                              <Button
                                variant="danger"
                                size="sm"
                                icon={Ban}
                                onClick={() => setRevokingCertificate(certificate)}
                              >
                                Révoquer
                              </Button>
                            )}
                          </div>
                          {certificate.revocationReason && isCompanyView && (
                            <p className="mt-2 text-xs text-ink-500">Motif : {certificate.revocationReason}</p>
                          )}
                        </article>
                      );
                    })}
                    {!activeCertificate && canManage && companyVerificationStatus !== "VERIFIED" && (
                      <p className="text-sm text-ink-500">L’entreprise doit être vérifiée pour délivrer une attestation.</p>
                    )}
                    {!activeCertificate && canIssueCertificate && (
                      <form onSubmit={handleIssueCertificate} className="flex flex-col gap-3 border-t border-mist-200 pt-4">
                        <p className="text-sm text-ink-500">Renseignez les dates réelles du stage pour créer l’attestation.</p>
                        <Field label="Date de début">
                          <Input
                            type="date"
                            required
                            value={certificateDates.startDate}
                            onChange={(event) => setCertificateDates({ ...certificateDates, startDate: event.target.value })}
                          />
                        </Field>
                        <Field label="Date de fin">
                          <Input
                            type="date"
                            required
                            min={certificateDates.startDate || undefined}
                            value={certificateDates.endDate}
                            onChange={(event) => setCertificateDates({ ...certificateDates, endDate: event.target.value })}
                          />
                        </Field>
                        <Button type="submit" loading={acting} disabled={!certificateDates.startDate || !certificateDates.endDate}>
                          Délivrer l’attestation
                        </Button>
                      </form>
                    )}
                    {isCompanyView && !canManage && (
                      <p className="text-xs text-ink-400">Consultation uniquement</p>
                    )}
                  </div>
                )}
              </section>
            </>
          )}
        </aside>
      </div>

      {/* Accept confirmation */}
      <Modal
        open={confirmAction === "accept"}
        onClose={() => setConfirmAction(null)}
        title="Accepter cette demande de stage ?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmAction(null)}>Annuler</Button>
            <Button loading={acting} onClick={() => runAction("accept")}>Confirmer</Button>
          </>
        }
      >
        L'étudiant recevra une notification de votre acceptation.
      </Modal>

      {/* Reject confirmation with optional reason */}
      <Modal
        open={confirmAction === "reject"}
        onClose={() => setConfirmAction(null)}
        title="Refuser cette demande ?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmAction(null)}>Annuler</Button>
            <Button variant="danger" loading={acting} onClick={() => runAction("reject")}>Confirmer le refus</Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <p>L'étudiant recevra une notification de ce refus.</p>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink-900">Motif (facultatif)</span>
            <Select value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}>
              <option value="">Ne pas préciser</option>
              {REJECTION_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </Select>
          </label>
        </div>
      </Modal>

      {/* Withdraw confirmation */}
      <Modal
        open={confirmAction === "withdraw"}
        onClose={() => setConfirmAction(null)}
        title="Retirer votre demande ?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmAction(null)}>Annuler</Button>
            <Button variant="danger" loading={acting} onClick={() => runAction("withdraw")}>Confirmer le retrait</Button>
          </>
        }
      >
        Cette action est irréversible. L'entreprise verra que vous avez retiré votre candidature.
      </Modal>

      {/* Propose interview */}
      <Modal
        open={interviewOpen}
        onClose={() => setInterviewOpen(false)}
        title="Proposer un entretien"
        footer={
          <>
            <Button variant="secondary" onClick={() => setInterviewOpen(false)}>Annuler</Button>
            <Button loading={acting} onClick={handleProposeInterview}>Envoyer la proposition</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Date">
              <Input type="date" value={interviewForm.date} onChange={(e) => setInterviewForm({ ...interviewForm, date: e.target.value })} />
            </Field>
            <Field label="Heure">
              <Input type="time" value={interviewForm.time} onChange={(e) => setInterviewForm({ ...interviewForm, time: e.target.value })} />
            </Field>
          </div>
          <Field label="Mode">
            <Select value={interviewForm.mode} onChange={(e) => setInterviewForm({ ...interviewForm, mode: e.target.value })}>
              {Object.entries(INTERVIEW_MODE_LABELS).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
            </Select>
          </Field>
          <Field label="Lieu ou lien" hint="Adresse, salle, ou lien de visioconférence">
            <Input value={interviewForm.location} onChange={(e) => setInterviewForm({ ...interviewForm, location: e.target.value })} />
          </Field>
          <Field label="Message" hint="Facultatif">
            <textarea
              rows={3}
              value={interviewForm.message}
              onChange={(e) => setInterviewForm({ ...interviewForm, message: e.target.value })}
              className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600"
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={!!revokingCertificate}
        onClose={() => {
          setRevokingCertificate(null);
          setRevocationReason("");
        }}
        title="Révoquer cette attestation ?"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setRevokingCertificate(null);
                setRevocationReason("");
              }}
            >
              Annuler
            </Button>
            <Button
              variant="danger"
              loading={acting}
              disabled={revocationReason.trim().length < 3}
              onClick={handleRevokeCertificate}
            >
              Confirmer la révocation
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <p>Cette action est définitive. Le motif reste interne à l’entreprise et une nouvelle attestation pourra ensuite être créée.</p>
          <Field label="Motif de révocation">
            <textarea
              required
              minLength={3}
              maxLength={1000}
              rows={3}
              value={revocationReason}
              onChange={(event) => setRevocationReason(event.target.value)}
              className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600"
            />
          </Field>
        </div>
      </Modal>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
