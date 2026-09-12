import { useState } from "react";
import Modal from "../Modal";
import Button from "../Button";
import { Field, Input, Select } from "../Input";
import { STUDY_LEVELS } from "../../data/constants";

const EMPTY = { institution: "", degree: "", fieldOfStudy: "", level: "", startDate: "", endDate: "", current: false, description: "" };

export default function EducationForm({ open, onClose, onSubmit, initial, loading }) {
  const [form, setForm] = useState(initial || EMPTY);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, endDate: form.current ? null : form.endDate || null, startDate: form.startDate || null });
  };

  if (!open) return null;

  return (
    <Modal open={open} onClose={onClose} title={initial ? "Modifier la formation" : "Ajouter une formation"}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Établissement"><Input required value={form.institution} onChange={set("institution")} placeholder="Ex : Université Cheikh Anta Diop" /></Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Diplôme"><Input value={form.degree} onChange={set("degree")} placeholder="Ex : Licence" /></Field>
          <Field label="Filière"><Input value={form.fieldOfStudy} onChange={set("fieldOfStudy")} placeholder="Ex : Développement web" /></Field>
        </div>
        <Field label="Niveau">
          <Select value={form.level} onChange={set("level")}>
            <option value="">Choisir</option>
            {STUDY_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </Select>
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Date de début"><Input type="date" value={form.startDate || ""} onChange={set("startDate")} /></Field>
          <Field label="Date de fin" hint={form.current ? "Formation en cours" : undefined}>
            <Input type="date" value={form.endDate || ""} onChange={set("endDate")} disabled={form.current} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink-700">
          <input type="checkbox" checked={form.current} onChange={(e) => setForm({ ...form, current: e.target.checked })} className="h-4 w-4 rounded border-mist-200 text-primary-700" />
          Formation en cours
        </label>
        <Field label="Description" hint="Facultatif">
          <textarea rows={3} value={form.description || ""} onChange={set("description")} className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600" />
        </Field>
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Annuler</Button>
          <Button type="submit" loading={loading}>Enregistrer</Button>
        </div>
      </form>
    </Modal>
  );
}
