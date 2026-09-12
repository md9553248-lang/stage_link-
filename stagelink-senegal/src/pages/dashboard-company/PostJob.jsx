import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Send } from "lucide-react";
import { Field, Input, Select } from "../../components/Input";
import Button from "../../components/Button";
import Toast from "../../components/Toast";
import { Spinner } from "../../components/Loading";
import { useToast } from "../../hooks/useToast";
import { DOMAINS, REGIONS, JOB_TYPES, DURATIONS, WORK_MODES, STUDY_LEVELS } from "../../data/constants";
import DomainSpecializationPicker from "../../components/DomainSpecializationPicker";
import { normalizeInternship, labelToTypeCode, labelToWorkModeCode } from "../../utils/apiMappers";
import * as internshipService from "../../services/internshipService";
import { formatApiError } from "../../utils/formatApiError";

const EMPTY_FORM = {
  title: "", domain: "", specialization: "", region: "", type: "", workMode: "", duration: "",
  description: "", missions: "", skillsRequired: "", skillsNiceToHave: "", benefits: "",
  requiredLevel: "", minExperienceMonths: "",
};

export default function PostJob() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { toast, showToast, clearToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (!isEdit) return;
    internshipService
      .getById(id)
      .then((data) => {
        const job = normalizeInternship(data);
        setForm({
          title: job.title,
          domain: job.domain,
          region: job.region,
          type: job.type,
          workMode: job.workMode,
          duration: job.duration,
          description: job.description,
          missions: (job.missions || []).join("\n"),
          skillsRequired: (job.skillsRequired || []).join(", "),
          skillsNiceToHave: (job.skillsNiceToHave || []).join(", "),
          benefits: (job.benefits || []).join(", "),
          requiredLevel: job.requiredLevel || "",
          minExperienceMonths: job.minExperienceMonths != null ? String(job.minExperienceMonths) : "",
        });
        setLoading(false);
      })
      .catch(() => {
        showToast("Impossible de charger cette offre.", "error");
        navigate("/dashboard/entreprise/offres");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        domain: form.domain,
        region: form.region,
        type: labelToTypeCode(form.type),
        workMode: labelToWorkModeCode(form.workMode),
        duration: form.duration,
        missions: form.missions.split("\n").map((m) => m.trim()).filter(Boolean),
        skillsRequired: form.skillsRequired.split(",").map((s) => s.trim()).filter(Boolean),
        skillsNiceToHave: form.skillsNiceToHave.split(",").map((s) => s.trim()).filter(Boolean),
        benefits: form.benefits.split(",").map((s) => s.trim()).filter(Boolean),
        requiredLevel: form.requiredLevel || null,
        minExperienceMonths: form.minExperienceMonths ? parseInt(form.minExperienceMonths, 10) : null,
      };

      if (isEdit) {
        await internshipService.update(id, payload);
        showToast("Offre modifiée avec succès.");
      } else {
        await internshipService.create(payload);
        showToast("Offre publiée avec succès.");
      }
      setTimeout(() => navigate("/dashboard/entreprise/offres"), 700);
    } catch (err) {
      showToast(formatApiError(err, "Impossible d'enregistrer cette offre."), "error");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size={26} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="font-display text-xl font-semibold text-ink-900">
        {isEdit ? "Modifier l'offre" : "Publier une offre"}
      </h2>
      <p className="mt-1 text-sm text-ink-500">Décrivez le poste pour attirer les meilleurs profils.</p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5 rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
        <Field label="Titre du stage">
          <Input
            required
            placeholder="Ex : Assistant Comptable Stagiaire, Technicien Agricole, Développeur Frontend"
            value={form.title}
            onChange={set("title")}
          />
        </Field>

        <DomainSpecializationPicker
          required
          mode="name"
          domainValue={form.domain}
          specializationValue={form.specialization || ""}
          onChange={({ domainName, specializationName }) => {
            setForm((prev) => ({
              ...prev,
              domain: domainName,
              specialization: specializationName,
            }));
          }}
          labelDomain="Domaine de l'offre"
          labelSpecialization="Spécialité recommandée"
          allowEmptySpecialization={true}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Région">
            <Select required value={form.region} onChange={set("region")}>
              <option value="">Choisir</option>
              {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </Select>
          </Field>
          <Field label="Type de stage">
            <Select required value={form.type} onChange={set("type")}>
              <option value="">Choisir</option>
              {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </Field>
          <Field label="Durée">
            <Select required value={form.duration} onChange={set("duration")}>
              <option value="">Choisir</option>
              {DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
            </Select>
          </Field>
          <Field label="Télétravail">
            <Select required value={form.workMode} onChange={set("workMode")}>
              <option value="">Choisir</option>
              {WORK_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
            </Select>
          </Field>
        </div>

        <Field label="Description">
          <textarea rows={3} required value={form.description} onChange={set("description")} className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600" />
        </Field>

        <Field label="Missions" hint="Une mission par ligne">
          <textarea rows={3} value={form.missions} onChange={set("missions")} className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600" />
        </Field>

        <Field label="Compétences recherchées" hint="Séparées par des virgules">
          <Input placeholder="Ex : Excel, Sage, Comptabilité générale, Communication" value={form.skillsRequired} onChange={set("skillsRequired")} />
        </Field>

        <Field label="Compétences appréciées" hint="Séparées par des virgules, facultatif">
          <Input placeholder="Ex : Anglais, Rigueur, Esprit d'équipe" value={form.skillsNiceToHave} onChange={set("skillsNiceToHave")} />
        </Field>

        <Field label="Avantages" hint="Séparés par des virgules, facultatif">
          <Input placeholder="Ex : Indemnité de stage, Transport pris en charge, Tutorat individuel" value={form.benefits} onChange={set("benefits")} />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Niveau d'étude recommandé" hint="Facultatif — utilisé pour le matching">
            <Select value={form.requiredLevel} onChange={set("requiredLevel")}>
              <option value="">Non précisé</option>
              {STUDY_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </Select>
          </Field>
          <Field label="Expérience recommandée (mois)" hint="Facultatif, non éliminatoire">
            <Input type="number" min="0" placeholder="Ex : 3" value={form.minExperienceMonths} onChange={set("minExperienceMonths")} />
          </Field>
        </div>

        <Button type="submit" size="lg" icon={Send} loading={saving} className="mt-2 self-start">
          {isEdit ? "Enregistrer les modifications" : "Publier l'offre"}
        </Button>
      </form>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
