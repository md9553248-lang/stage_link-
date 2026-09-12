import { useState } from "react";
import Modal from "../Modal";
import Button from "../Button";
import { Field, Input, Select } from "../Input";
import { EXPERIENCE_TYPE_LABELS } from "../../data/constants";

const EMPTY = { title: "", company: "", location: "", type: "STAGE", startDate: "", endDate: "", current: false, description: "" };

export default function ExperienceForm({ open, onClose, onSubmit, initial, loading }) {
  const [form, setForm] = useState(initial || EMPTY);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, endDate: form.current ? null : form.endDate || null, startDate: form.startDate || null });
  };

  if (!open) return null;

  return (
    <Modal open={open} onClose={onClose} title={initial ? "Modifier l'expérience" : "Ajouter une expérience"}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Poste"><Input required value={form.title} onChange={set("title")} placeholder="Ex : Développeur web" /></Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Entreprise"><Input value={form.company} onChange={set("company")} /></Field>
          <Field label="Localisation"><Input value={form.location} onChange={set("location")} placeholder="Ex : Dakar" /></Field>
        </div>
        <Field label="Type d'expérience">
          <Select value={form.type} onChange={set("type")}>
            {Object.entries(EXPERIENCE_TYPE_LABELS).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
          </Select>
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Date de début"><Input type="date" value={form.startDate || ""} onChange={set("startDate")} /></Field>
          <Field label="Date de fin">
            <Input type="date" value={form.endDate || ""} onChange={set("endDate")} disabled={form.current} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink-700">
          <input type="checkbox" checked={form.current} onChange={(e) => setForm({ ...form, current: e.target.checked })} className="h-4 w-4 rounded border-mist-200 text-primary-700" />
          Expérience actuelle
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
