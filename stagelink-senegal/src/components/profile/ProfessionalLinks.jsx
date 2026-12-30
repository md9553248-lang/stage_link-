import { useState } from "react";
import { Link2, Globe, Save, ExternalLink } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "../icons/BrandIcons";
import SectionCard from "./SectionCard";
import { Field, Input } from "../Input";
import Button from "../Button";
import * as studentProfileService from "../../services/studentProfileService";
import { formatApiError } from "../../utils/formatApiError";

const LINKS_META = [
  { key: "linkedinUrl", label: "LinkedIn", icon: LinkedinIcon, placeholder: "https://linkedin.com/in/…" },
  { key: "githubUrl", label: "GitHub", icon: GithubIcon, placeholder: "https://github.com/…" },
  { key: "portfolioUrl", label: "Portfolio", icon: Globe, placeholder: "https://…" },
];

function isValidUrl(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export default function ProfessionalLinks({ studentId, profile, canEdit, onChanged, onError }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    linkedinUrl: profile.linkedinUrl || "",
    githubUrl: profile.githubUrl || "",
    portfolioUrl: profile.portfolioUrl || "",
  });

  const hasAny = LINKS_META.some((l) => profile[l.key]);

  const handleSave = async () => {
    for (const l of LINKS_META) {
      if (!isValidUrl(form[l.key])) {
        onError(`Le lien ${l.label} n'est pas une URL valide.`);
        return;
      }
    }
    setSaving(true);
    try {
      await studentProfileService.updateProfile(studentId, form);
      setEditing(false);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible d'enregistrer vos liens."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionCard
      icon={Link2}
      title="Liens professionnels"
      canEdit={canEdit}
      onAdd={!editing ? () => setEditing(true) : undefined}
      addLabel={hasAny ? "Modifier" : "Ajouter"}
      isEmpty={!editing && !hasAny}
      emptyLabel="Aucun lien professionnel renseigné."
    >
      {!editing && hasAny && (
        <div className="flex flex-wrap gap-3">
          {LINKS_META.filter((l) => profile[l.key]).map((l) => (
            <a
              key={l.key}
              href={profile[l.key]}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-full border border-mist-200 px-3.5 py-1.5 text-sm font-medium text-ink-700 transition-colors hover:border-primary-600 hover:text-primary-700"
            >
              <l.icon size={14} /> {l.label} <ExternalLink size={12} className="text-ink-300" />
            </a>
          ))}
        </div>
      )}

      {editing && (
        <div className="flex flex-col gap-4">
          {LINKS_META.map((l) => (
            <Field key={l.key} label={l.label}>
              <Input type="url" icon={l.icon} placeholder={l.placeholder} value={form[l.key]} onChange={(e) => setForm({ ...form, [l.key]: e.target.value })} />
            </Field>
          ))}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditing(false)}>Annuler</Button>
            <Button icon={Save} loading={saving} onClick={handleSave}>Enregistrer</Button>
          </div>
        </div>
      )}
    </SectionCard>
  );
}
