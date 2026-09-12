import { useEffect, useState, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  MapPin, Clock, Calendar, Building2, CheckCircle2, Heart, ChevronLeft, Wifi,
} from "lucide-react";
import Badge from "../components/Badge";
import Button from "../components/Button";
import MatchScore from "../components/MatchScore";
import ApplyModal from "../components/ApplyModal";
import Toast from "../components/Toast";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import { Spinner } from "../components/Loading";
import { formatRelativeDays } from "../utils/format";
import { normalizeInternship } from "../utils/apiMappers";
import { useFavorites } from "../hooks/useFavorites";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../context/AuthContext";
import * as internshipService from "../services/internshipService";
import * as applicationService from "../services/applicationService";
import { formatApiError } from "../utils/formatApiError";

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { isFavorite, toggleFavorite, isStudent } = useFavorites();
  const { toast, showToast, clearToast } = useToast();

  const [job, setJob] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | success | error | notfound
  const [match, setMatch] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  const fetchJob = useCallback(() => {
    setStatus("loading");
    internshipService
      .getById(id)
      .then((data) => {
        setJob(normalizeInternship(data));
        setStatus("success");
      })
      .catch((err) => setStatus(err.status === 404 ? "notfound" : "error"));
  }, [id]);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  // The match score always comes from the real backend engine — never
  // estimated client-side. Silently skipped for non-students or an
  // incomplete profile (the endpoint returns 400 in that case).
  useEffect(() => {
    if (!isStudent) return;
    internshipService
      .getMatch(id)
      .then(setMatch)
      .catch(() => setMatch(null));
  }, [id, isStudent]);

  if (status === "loading") {
    return (
      <div className="container-page flex min-h-[50vh] items-center justify-center py-16">
        <Spinner size={28} />
      </div>
    );
  }

  if (status === "notfound") {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Offre introuvable"
          description="Cette offre de stage n'existe pas ou a été retirée."
          action={<Button as={Link} to="/stages">Retour aux offres</Button>}
        />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="container-page py-16">
        <ErrorState
          title="Impossible de charger cette offre"
          description="Vérifiez votre connexion et réessayez."
          onRetry={fetchJob}
        />
      </div>
    );
  }

  const company = job.company;

  const handleFavoriteClick = () => {
    if (!isStudent) {
      navigate("/connexion", { state: { from: { pathname: `/stages/${id}` } } });
      return;
    }
    toggleFavorite(job.id);
  };

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      navigate("/connexion", { state: { from: { pathname: `/stages/${id}` } } });
      return;
    }
    if (user.role !== "STUDENT") {
      showToast("Seuls les étudiants peuvent postuler à une offre.", "error");
      return;
    }
    setConfirmOpen(true);
  };

  const handleApply = async ({ coverLetter, message }) => {
    setApplying(true);
    try {
      // Note V1 : le backend stocke uniquement une URL de CV (chaîne de
      // caractères) ; l'envoi réel du fichier n'est pas encore pris en
      // charge côté serveur (nécessiterait un stockage de fichiers dédié).
      await applicationService.create({ internshipId: job.id, coverLetter, message });
      setApplying(false);
      setApplied(true);
      setConfirmOpen(false);
      showToast("Candidature envoyée avec succès 🎉");
    } catch (err) {
      setApplying(false);
      if (err.status === 409) {
        setAlreadyApplied(true);
        setConfirmOpen(false);
        showToast("Vous avez déjà postulé à cette offre.", "error");
      } else {
        showToast(formatApiError(err, "Impossible d'envoyer votre candidature."), "error");
      }
    }
  };

  return (
    <div className="container-page py-8 sm:py-12">
      <Link to="/stages" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-primary-700">
        <ChevronLeft size={15} /> Retour aux offres
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <span
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-semibold text-white"
                  style={{ backgroundColor: company.color }}
                >
                  {company.initials}
                </span>
                <div>
                  <h1 className="font-display text-2xl font-semibold text-ink-900">{job.title}</h1>
                  {company.id ? (
                    <Link to={`/entreprises/${company.id}`} className="mt-1 flex items-center gap-1.5 text-sm font-medium text-primary-700 hover:text-primary-900">
                      <Building2 size={14} /> {company.name}
                    </Link>
                  ) : (
                    <span className="mt-1 flex items-center gap-1.5 text-sm font-medium text-ink-500">
                      <Building2 size={14} /> {company.name}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap justify-end gap-2">
                {job.isNew && <Badge tone="accent">Nouveau</Badge>}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-y border-mist-200 py-5 text-sm text-ink-700">
              <span className="flex items-center gap-1.5"><MapPin size={15} className="text-ink-300" /> {job.region}</span>
              <span className="flex items-center gap-1.5"><Clock size={15} className="text-ink-300" /> {job.duration}</span>
              {job.workMode && (
                <span className="flex items-center gap-1.5"><Wifi size={15} className="text-ink-300" /> {job.workMode}</span>
              )}
              <span className="flex items-center gap-1.5"><Calendar size={15} className="text-ink-300" /> {formatRelativeDays(job.postedDaysAgo)}</span>
              <Badge tone="primary">{job.domain}</Badge>
              <Badge tone="neutral">{job.type}</Badge>
              {job.requiredLevel && <Badge tone="neutral">Niveau {job.requiredLevel}</Badge>}
              {job.minExperienceMonths ? <Badge tone="neutral">{job.minExperienceMonths} mois d'expérience recommandés</Badge> : null}
            </div>

            <section className="mt-6">
              <h2 className="font-display text-lg font-semibold text-ink-900">Description</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{job.description}</p>
            </section>

            {job.missions?.length > 0 && (
              <section className="mt-6">
                <h2 className="font-display text-lg font-semibold text-ink-900">Missions</h2>
                <ul className="mt-2 flex flex-col gap-2">
                  {job.missions.map((m) => (
                    <li key={m} className="flex items-start gap-2 text-sm leading-relaxed text-ink-500">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-primary-600" /> {m}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mt-6">
              <h2 className="font-display text-lg font-semibold text-ink-900">Profil recherché</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {job.skillsRequired.map((s) => <Badge key={s} tone="primary">{s}</Badge>)}
                {job.skillsNiceToHave.map((s) => <Badge key={s} tone="neutral">{s} (atout)</Badge>)}
              </div>
            </section>

            {job.benefits?.length > 0 && (
              <section className="mt-6">
                <h2 className="font-display text-lg font-semibold text-ink-900">Avantages</h2>
                <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {job.benefits.map((b) => (
                    <li key={b} className="flex items-center gap-2 text-sm text-ink-500">
                      <CheckCircle2 size={15} className="text-primary-600" /> {b}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {match && (
            <div className="mt-6 rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
              <h3 className="mb-4 font-display text-base font-semibold text-ink-900">
                Compatibilité avec votre profil
              </h3>
              <MatchScore
                score={match.score}
                breakdown={match.breakdown}
                strengths={match.strengths}
                missing={match.missing}
                defaultExpanded
                size="lg"
              />
            </div>
          )}
        </div>

        <aside>
          <div className="sticky top-24 flex flex-col gap-3 rounded-card border border-mist-200 bg-white p-6 shadow-soft">
            {applied || alreadyApplied ? (
              <div className="flex flex-col items-center gap-2 py-4 text-center">
                <CheckCircle2 size={28} className="text-primary-600" />
                <p className="text-sm font-medium text-ink-900">
                  {applied ? "Candidature envoyée" : "Vous avez déjà postulé"}
                </p>
                <p className="text-xs text-ink-500">Vous pouvez suivre son statut depuis votre tableau de bord.</p>
                <Button as={Link} to="/dashboard/etudiant/candidatures" variant="secondary" size="sm" className="mt-2">
                  Voir mes candidatures
                </Button>
              </div>
            ) : (
              <Button size="lg" onClick={handleApplyClick}>
                Postuler maintenant
              </Button>
            )}
            <Button
              variant="secondary"
              icon={Heart}
              onClick={handleFavoriteClick}
              className={isFavorite(job.id) ? "text-danger-500 border-danger-100" : ""}
            >
              {isFavorite(job.id) ? "Retirer des favoris" : "Ajouter aux favoris"}
            </Button>

            <div className="mt-2 border-t border-mist-200 pt-4 text-sm text-ink-500">
              <p className="font-medium text-ink-900">{company.name}</p>
              {company.sector && <p className="mt-1">{company.sector}</p>}
            </div>
          </div>
        </aside>
      </div>

      <ApplyModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onSubmit={handleApply}
        jobTitle={job.title}
        companyName={company.name}
        loading={applying}
      />

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
