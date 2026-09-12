import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ChevronLeft, Send, FileText, CheckCircle2 } from "lucide-react";
import StepProgress from "../components/StepProgress";
import Button from "../components/Button";
import Badge from "../components/Badge";
import { Field, Input, Select } from "../components/Input";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import { Spinner } from "../components/Loading";
import { DOMAINS, JOB_TYPES, DURATIONS, WORK_MODES } from "../data/constants";
import DomainSpecializationPicker from "../components/DomainSpecializationPicker";
import { labelToTypeCode, labelToWorkModeCode, initialsFromName, colorFromString } from "../utils/apiMappers";
import { useAuth } from "../context/AuthContext";
import { formatApiError } from "../utils/formatApiError";
import * as companyService from "../services/companyService";
import * as applicationService from "../services/applicationService";

const STEPS = ["Entreprise", "Informations", "Message", "Documents", "Récapitulatif"];

export default function SpontaneousRequestForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();

  const [company, setCompany] = useState(null);
  const [status, setStatus] = useState("loading");
  const [step, setStep] = useState(1);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    desiredDomain: "", desiredSpecialization: "", desiredPosition: "", desiredType: "", desiredStartDate: "",
    desiredDuration: "", desiredWorkMode: "", message: "", coverLetter: "",
  });

  useEffect(() => {
    companyService
      .getById(id)
      .then((data) => {
        setCompany(data);
        setStatus("success");
      })
      .catch((err) => setStatus(err.status === 404 ? "notfound" : "error"));
  }, [id]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async () => {
    setSending(true);
    setError("");
    try {
      await applicationService.createSpontaneous(id, {
        ...form,
        desiredType: form.desiredType ? labelToTypeCode(form.desiredType) : undefined,
        desiredWorkMode: form.desiredWorkMode ? labelToWorkModeCode(form.desiredWorkMode) : undefined,
      });
      setSent(true);
    } catch (err) {
      setError(formatApiError(err, "Impossible d'envoyer votre demande."));
    } finally {
      setSending(false);
    }
  };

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
        <EmptyState title="Entreprise introuvable" action={<Button as={Link} to="/entreprises">Retour aux entreprises</Button>} />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="container-page py-16">
        <ErrorState title="Impossible de charger cette entreprise" onRetry={() => window.location.reload()} />
      </div>
    );
  }

  if (sent) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-100 text-primary-700">
          <CheckCircle2 size={26} />
        </span>
        <h1 className="mt-5 font-display text-2xl font-semibold text-ink-900">Votre demande a bien été envoyée.</h1>
        <p className="mt-2 max-w-sm text-sm text-ink-500">
          {company.name} recevra votre demande de stage spontanée et pourra vous répondre depuis votre espace candidatures.
        </p>
        <div className="mt-6 flex gap-3">
          <Button as={Link} to="/dashboard/etudiant/candidatures">Voir mes candidatures</Button>
          <Button as={Link} to="/entreprises" variant="secondary">Retour aux entreprises</Button>
        </div>
      </div>
    );
  }

  const initials = initialsFromName(company.name);
  const color = colorFromString(company.id);

  return (
    <div className="container-page mx-auto max-w-2xl py-8 sm:py-12">
      <Link to={`/entreprises/${id}`} className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-primary-700">
        <ChevronLeft size={15} /> Retour au profil de l'entreprise
      </Link>

      <h1 className="font-display text-2xl font-semibold text-ink-900">Demander un stage</h1>
      <p className="mt-1 text-sm text-ink-500">Envoyez une candidature spontanée directement à une entreprise.</p>

      <div className="mt-7 rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
        <div className="mb-7"><StepProgress steps={STEPS} current={step} /></div>

        {error && step === STEPS.length && (
          <div className="mb-4 rounded-xl bg-danger-100 px-3.5 py-2.5 text-sm text-danger-500">{error}</div>
        )}

        {step === 1 && (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-semibold text-white" style={{ backgroundColor: color }}>
              {initials}
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-ink-900">{company.name}</p>
              {company.sector && <p className="text-sm text-ink-500">{company.sector}</p>}
              {company.location && <p className="text-sm text-ink-500">{company.location}</p>}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            <DomainSpecializationPicker
              mode="name"
              domainValue={form.desiredDomain}
              specializationValue={form.desiredSpecialization}
              onChange={({ domainName, specializationName }) => {
                setForm((prev) => ({
                  ...prev,
                  desiredDomain: domainName,
                  desiredSpecialization: specializationName,
                }));
              }}
              labelDomain="Domaine souhaité"
              labelSpecialization="Spécialité souhaitée"
              allowEmptySpecialization={true}
            />
            <Field label="Poste souhaité">
              <Input
                placeholder="Ex : Assistant Comptable, Technicien Agricole, Juriste Stagiaire, Développeur Web"
                value={form.desiredPosition}
                onChange={set("desiredPosition")}
              />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Type de stage">
                <Select value={form.desiredType} onChange={set("desiredType")}>
                  <option value="">Choisir</option>
                  {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </Select>
              </Field>
              <Field label="Durée">
                <Select value={form.desiredDuration} onChange={set("desiredDuration")}>
                  <option value="">Choisir</option>
                  {DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                </Select>
              </Field>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Date de début souhaitée"><Input type="date" value={form.desiredStartDate} onChange={set("desiredStartDate")} /></Field>
              <Field label="Mode de travail souhaité">
                <Select value={form.desiredWorkMode} onChange={set("desiredWorkMode")}>
                  <option value="">Choisir</option>
                  {WORK_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
                </Select>
              </Field>
            </div>
          </div>
        )}

        {step === 3 && (
          <Field label="Présentez votre demande">
            <textarea
              rows={8}
              required
              value={form.message}
              onChange={set("message")}
              placeholder="Présentez-vous, expliquez votre motivation pour rejoindre cette entreprise…"
              className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600"
            />
          </Field>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-4">
            <Field label="CV">
              <div className="flex items-center gap-3 rounded-xl border border-mist-200 p-4">
                <FileText size={20} className="text-primary-700" />
                {profile?.cvUrl ? (
                  <div>
                    <p className="text-sm font-medium text-ink-900">{profile.cvFileName || "Mon CV"}</p>
                    <p className="text-xs text-ink-500">Le CV de votre profil sera joint automatiquement.</p>
                  </div>
                ) : (
                  <p className="text-sm text-accent-600">
                    Aucun CV sur votre profil — <Link to="/dashboard/etudiant/profil" className="underline">ajoutez-en un</Link> pour renforcer votre demande.
                  </p>
                )}
              </div>
            </Field>
            <Field label="Lettre de motivation" hint="Facultatif">
              <textarea
                rows={5}
                value={form.coverLetter}
                onChange={set("coverLetter")}
                className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600"
              />
            </Field>
          </div>
        )}

        {step === 5 && (
          <div className="flex flex-col gap-3 text-sm">
            <SummaryRow label="Entreprise" value={company.name} />
            {form.desiredPosition && <SummaryRow label="Poste" value={form.desiredPosition} />}
            {form.desiredDomain && <SummaryRow label="Domaine" value={form.desiredDomain} />}
            {form.desiredSpecialization && <SummaryRow label="Spécialité" value={form.desiredSpecialization} />}
            {form.desiredType && <SummaryRow label="Type" value={form.desiredType} />}
            {form.desiredDuration && <SummaryRow label="Durée" value={form.desiredDuration} />}
            {form.desiredWorkMode && <SummaryRow label="Mode de travail" value={form.desiredWorkMode} />}
            {form.desiredStartDate && <SummaryRow label="Début souhaité" value={form.desiredStartDate} />}
            <SummaryRow label="CV" value={profile?.cvFileName || (profile?.cvUrl ? "CV du profil" : "Aucun CV")} />
            <div>
              <p className="font-medium text-ink-900">Message</p>
              <p className="mt-1 text-ink-500">{form.message || <span className="italic text-ink-300">Aucun message renseigné</span>}</p>
            </div>
          </div>
        )}

        <div className="mt-7 flex items-center justify-between border-t border-mist-200 pt-5">
          <button
            type="button"
            onClick={() => (step === 1 ? navigate(`/entreprises/${id}`) : setStep(step - 1))}
            className="flex items-center gap-1 text-sm font-medium text-ink-500 hover:text-ink-900"
          >
            <ChevronLeft size={15} /> Retour
          </button>
          {step < STEPS.length ? (
            <Button onClick={() => setStep(step + 1)} disabled={step === 3 && !form.message.trim()}>
              Continuer
            </Button>
          ) : (
            <Button icon={Send} loading={sending} onClick={handleSubmit}>
              Envoyer ma demande
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-500">{label}</span>
      <span className="font-medium text-ink-900">{value}</span>
    </div>
  );
}
