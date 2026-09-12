import { useState, useEffect } from "react";
import { Target, Save } from "lucide-react";
import SectionCard from "./SectionCard";
import { Field, Input, Select } from "../Input";
import Button from "../Button";
import Badge from "../Badge";
import { DOMAINS, REGIONS, JOB_TYPES, DURATIONS, WORK_MODES } from "../../data/constants";
import { labelToTypeCode, typeCodeToLabel, labelToWorkModeCode, workModeCodeToLabel } from "../../utils/apiMappers";
import * as studentProfileService from "../../services/studentProfileService";
import { formatApiError } from "../../utils/formatApiError";

export default function InternshipPreferences({ studentId, preferences, canEdit, onChanged, onError }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(() => toFormState(preferences));

  useEffect(() => setForm(toFormState(preferences)), [preferences]);

  function toFormState(p) {
    return {
      domains: p?.domains || [],
      regions: p?.regions || [],
      type: p?.type ? typeCodeToLabel(p.type) : "",
      duration: p?.duration || "",
      workModes: (p?.workModes || []).map(workModeCodeToLabel),
      availableFrom: p?.availableFrom || "",
    };
  }

  const toggle = (key, value) => {
    setForm((f) => ({
      ...f,
      [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await studentProfileService.updatePreferences(studentId, {
        domains: form.domains,
        regions: form.regions,
        type: form.type ? labelToTypeCode(form.type) : null,
        duration: form.duration || null,
        workModes: form.workModes.map(labelToWorkModeCode),
        availableFrom: form.availableFrom || null,
      });
      setEditing(false);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible d'enregistrer vos préférences."));
    } finally {
      setSaving(false);
    }
  };

  const hasAny = form.domains.length || form.regions.length || form.type || form.workModes.length;

  return (
    <SectionCard
      icon={Target}
      title="Préférences de stage"
      canEdit={canEdit}
      onAdd={!editing ? () => setEditing(true) : undefined}
      addLabel={hasAny ? "Modifier" : "Renseigner"}
      isEmpty={!editing && !hasAny}
      emptyLabel="Indiquez le type de stage que vous recherchez pour améliorer vos recommandations."
    >
      {!editing && hasAny && (
        <div className="flex flex-col gap-3 text-sm text-ink-700">
          {form.domains.length > 0 && <p><span className="font-medium text-ink-900">Domaines :</span> {form.domains.join(", ")}</p>}
          {form.regions.length > 0 && <p><span className="font-medium text-ink-900">Régions :</span> {form.regions.join(", ")}</p>}
          {form.type && <p><span className="font-medium text-ink-900">Type :</span> {form.type}</p>}
          {form.duration && <p><span className="font-medium text-ink-900">Durée souhaitée :</span> {form.duration}</p>}
          {form.workModes.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {form.workModes.map((m) => <Badge key={m} tone="neutral">{m}</Badge>)}
            </div>
          )}
        </div>
      )}

      {editing && (
        <div className="flex flex-col gap-4">
          <Field label="Domaines recherchés">
            <div className="flex flex-wrap gap-1.5">
              {DOMAINS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggle("domains", d)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    form.domains.includes(d) ? "border-primary-600 bg-primary-100 text-primary-700" : "border-mist-200 text-ink-700"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Régions souhaitées">
            <div className="flex flex-wrap gap-1.5">
              {REGIONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => toggle("regions", r)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    form.regions.includes(r) ? "border-primary-600 bg-primary-100 text-primary-700" : "border-mist-200 text-ink-700"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Type de stage">
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="">Choisir</option>
                {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
            </Field>
            <Field label="Durée souhaitée">
              <Select value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })}>
                <option value="">Choisir</option>
                {DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Mode de travail">
            <div className="flex flex-wrap gap-1.5">
              {WORK_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggle("workModes", m)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    form.workModes.includes(m) ? "border-primary-600 bg-primary-100 text-primary-700" : "border-mist-200 text-ink-700"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Disponible à partir de"><Input type="date" value={form.availableFrom || ""} onChange={(e) => setForm({ ...form, availableFrom: e.target.value })} /></Field>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => { setForm(toFormState(preferences)); setEditing(false); }}>Annuler</Button>
            <Button icon={Save} loading={saving} onClick={handleSave}>Enregistrer</Button>
          </div>
        </div>
      )}
    </SectionCard>
  );
}
