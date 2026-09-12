import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Field, Input, Select } from "../../components/Input";
import Button from "../../components/Button";
import Toast from "../../components/Toast";
import { Spinner } from "../../components/Loading";
import { useToast } from "../../hooks/useToast";
import { SECTORS, REGIONS } from "../../data/constants";
import { useAuth } from "../../context/AuthContext";
import * as companyService from "../../services/companyService";
import { formatApiError } from "../../utils/formatApiError";

export default function CompanySettings() {
  const { profile, refreshProfile } = useAuth();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const { toast, showToast, clearToast } = useToast();

  useEffect(() => {
    if (profile) setForm({ ...profile });
  }, [profile]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await companyService.update(profile.id, {
        name: form.name,
        sector: form.sector,
        location: form.location,
        phone: form.phone,
        description: form.description,
        website: form.website,
      });
      await refreshProfile();
      showToast("Informations mises à jour.");
    } catch (err) {
      showToast(formatApiError(err, "Impossible d'enregistrer."), "error");
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size={26} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <h2 className="font-display text-xl font-semibold text-ink-900">Paramètres</h2>

      <form onSubmit={handleSave} className="mt-6 flex flex-col gap-5 rounded-card border border-mist-200 bg-white p-6 shadow-soft">
        <h3 className="font-display text-base font-semibold text-ink-900">Informations de l'entreprise</h3>
        <Field label="Nom de l'entreprise"><Input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Secteur">
          <Select value={form.sector || ""} onChange={(e) => setForm({ ...form, sector: e.target.value })}>
            <option value="">Choisir</option>
            {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </Field>
        <Field label="Localisation">
          <Select value={form.location || ""} onChange={(e) => setForm({ ...form, location: e.target.value })}>
            <option value="">Choisir</option>
            {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
          </Select>
        </Field>
        <Field label="Téléphone"><Input type="tel" value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
        <Field label="Site web"><Input type="url" placeholder="https://…" value={form.website || ""} onChange={(e) => setForm({ ...form, website: e.target.value })} /></Field>
        <Field label="Description">
          <textarea rows={3} value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600" />
        </Field>
        <Button type="submit" icon={Save} loading={saving} className="self-start">Enregistrer</Button>
      </form>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
