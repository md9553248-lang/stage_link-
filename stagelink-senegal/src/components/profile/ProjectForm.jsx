import { useState } from "react";
import Modal from "../Modal";
import Button from "../Button";
import { Field, Input } from "../Input";

const EMPTY = { name: "", description: "", technologies: "", date: "", githubUrl: "", demoUrl: "" };

export default function ProjectForm({ open, onClose, onSubmit, initial, loading }) {
  const [form, setForm] = useState(
    initial ? { ...initial, technologies: (initial.technologies || []).join(", ") } : EMPTY
  );
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      technologies: form.technologies.split(",").map((t) => t.trim()).filter(Boolean),
      date: form.date || null,
    });
  };

  if (!open) return null;

  return (
    <Modal open={open} onClose={onClose} title={initial ? "Modifier le projet" : "Ajouter un projet"}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Nom du projet"><Input required value={form.name} onChange={set("name")} placeholder="Ex : StageLink Sénégal" /></Field>
        <Field label="Description">
          <textarea rows={3} value={form.description || ""} onChange={set("description")} className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600" />
        </Field>
        <Field label="Technologies utilisées" hint="Séparées par des virgules">
          <Input value={form.technologies} onChange={set("technologies")} placeholder="Ex : React, Node.js, PostgreSQL" />
        </Field>
        <Field label="Date"><Input type="date" value={form.date || ""} onChange={set("date")} /></Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Lien GitHub" hint="Facultatif"><Input type="url" value={form.githubUrl || ""} onChange={set("githubUrl")} placeholder="https://github.com/…" /></Field>
          <Field label="Lien démonstration" hint="Facultatif"><Input type="url" value={form.demoUrl || ""} onChange={set("demoUrl")} placeholder="https://…" /></Field>
        </div>
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Annuler</Button>
          <Button type="submit" loading={loading}>Enregistrer</Button>
        </div>
      </form>
    </Modal>
  );
}
