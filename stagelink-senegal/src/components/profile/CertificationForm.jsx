import { useState } from "react";
import Modal from "../Modal";
import Button from "../Button";
import { Field, Input } from "../Input";

const EMPTY = { name: "", organization: "", issueDate: "", expiryDate: "", verificationUrl: "" };

export default function CertificationForm({ open, onClose, onSubmit, initial, loading }) {
  const [form, setForm] = useState(initial || EMPTY);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, issueDate: form.issueDate || null, expiryDate: form.expiryDate || null });
  };

  if (!open) return null;

  return (
    <Modal open={open} onClose={onClose} title={initial ? "Modifier la certification" : "Ajouter une certification"}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Nom de la certification"><Input required value={form.name} onChange={set("name")} placeholder="Ex : AWS Cloud Practitioner" /></Field>
        <Field label="Organisme"><Input value={form.organization || ""} onChange={set("organization")} placeholder="Ex : Amazon Web Services" /></Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Date d'obtention"><Input type="date" value={form.issueDate || ""} onChange={set("issueDate")} /></Field>
          <Field label="Date d'expiration" hint="Facultatif"><Input type="date" value={form.expiryDate || ""} onChange={set("expiryDate")} /></Field>
        </div>
        <Field label="Lien de vérification" hint="Facultatif"><Input type="url" value={form.verificationUrl || ""} onChange={set("verificationUrl")} placeholder="https://…" /></Field>
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Annuler</Button>
          <Button type="submit" loading={loading}>Enregistrer</Button>
        </div>
      </form>
    </Modal>
  );
}
