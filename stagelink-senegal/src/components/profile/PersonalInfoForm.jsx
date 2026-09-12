import { useState } from "react";
import Modal from "../Modal";
import Button from "../Button";
import { Field, Input, Select } from "../Input";
import { REGIONS, STUDY_LEVELS } from "../../data/constants";
import DomainSpecializationPicker from "../DomainSpecializationPicker";

export default function PersonalInfoForm({ open, onClose, onSubmit, initial, loading }) {
  const [form, setForm] = useState(initial);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.firstName?.trim() || !form.lastName?.trim()) return;
    onSubmit(form);
  };

  if (!open) return null;

  return (
    <Modal open={open} onClose={onClose} title="Modifier mes informations personnelles">
      <form onSubmit={handleSubmit} className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto pr-1">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Prénom" error={!form.firstName?.trim() ? "Le prénom est obligatoire." : ""}>
            <Input required value={form.firstName || ""} onChange={set("firstName")} />
          </Field>
          <Field label="Nom" error={!form.lastName?.trim() ? "Le nom est obligatoire." : ""}>
            <Input required value={form.lastName || ""} onChange={set("lastName")} />
          </Field>
        </div>
        <Field label="Titre professionnel" hint="Ex : Stagiaire en Agronomie, Assistant Comptable, Développeur Web">
          <Input value={form.professionalTitle || ""} onChange={set("professionalTitle")} />
        </Field>
        <DomainSpecializationPicker
          mode="id"
          domainValue={form.domainId || ""}
          specializationValue={form.specializationId || ""}
          onChange={({ domainId, specializationId }) => {
            setForm((prev) => ({
              ...prev,
              domainId: domainId || null,
              specializationId: specializationId || null,
            }));
          }}
          labelDomain="Domaine principal"
          labelSpecialization="Spécialité principale"
        />
        <Field label="Téléphone"><Input type="tel" value={form.phone || ""} onChange={set("phone")} /></Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Ville"><Input value={form.city || ""} onChange={set("city")} placeholder="Ex : Dakar" /></Field>
          <Field label="Région">
            <Select value={form.region || ""} onChange={set("region")}>
              <option value="">Choisir</option>
              {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Pays"><Input value={form.country || "Sénégal"} onChange={set("country")} /></Field>
          <Field label="Date de naissance" hint="Facultatif">
            <Input type="date" value={form.dateOfBirth || ""} onChange={set("dateOfBirth")} />
          </Field>
        </div>
        <Field label="Université / École"><Input value={form.school || ""} onChange={set("school")} /></Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Filière / Programme"><Input value={form.program || ""} onChange={set("program")} placeholder="Ex : Licence Finance, BTS Comptabilité, DUT Génie Civil" /></Field>
          <Field label="Niveau d'étude">
            <Select value={form.level || ""} onChange={set("level")}>
              <option value="">Choisir</option>
              {STUDY_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </Select>
          </Field>
        </div>
        <Field label="Biographie" hint="Une courte présentation de vous">
          <textarea rows={3} value={form.bio || ""} onChange={set("bio")} className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600" />
        </Field>
        <div className="sticky bottom-0 mt-2 flex justify-end gap-2 border-t border-mist-200 bg-white pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Annuler</Button>
          <Button type="submit" loading={loading}>Enregistrer</Button>
        </div>
      </form>
    </Modal>
  );
}
