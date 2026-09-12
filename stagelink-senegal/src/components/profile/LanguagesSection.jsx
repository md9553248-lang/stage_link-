import { useState } from "react";
import { Languages as LanguagesIcon, X } from "lucide-react";
import SectionCard from "./SectionCard";
import Badge from "../Badge";
import { Input, Select } from "../Input";
import Button from "../Button";
import { LANGUAGE_LEVEL_LABELS } from "../../data/constants";
import * as studentProfileService from "../../services/studentProfileService";
import { formatApiError } from "../../utils/formatApiError";

export default function LanguagesSection({ studentId, languages, canEdit, onChanged, onError }) {
  const [name, setName] = useState("");
  const [level, setLevel] = useState("INTERMEDIAIRE");
  const [adding, setAdding] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setAdding(true);
    try {
      await studentProfileService.addLanguage(studentId, { name: name.trim(), level });
      setName("");
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible d'ajouter cette langue."));
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (langId) => {
    try {
      await studentProfileService.removeLanguage(studentId, langId);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible de retirer cette langue."));
    }
  };

  return (
    <SectionCard
      icon={LanguagesIcon}
      title="Langues"
      canEdit={false}
      isEmpty={languages.length === 0 && !canEdit}
      emptyLabel="Aucune langue renseignée."
    >
      <div className="flex flex-wrap gap-2">
        {languages.map((l) => (
          <Badge key={l.id} tone="neutral" className={canEdit ? "pr-1.5" : ""}>
            {l.name} — {LANGUAGE_LEVEL_LABELS[l.level] || l.level}
            {canEdit && (
              <button type="button" onClick={() => handleRemove(l.id)} className="ml-1 rounded-full hover:bg-mist" aria-label={`Retirer ${l.name}`}>
                <X size={12} />
              </button>
            )}
          </Badge>
        ))}
      </div>

      {canEdit && (
        <form onSubmit={handleAdd} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input placeholder="Ex : Anglais" value={name} onChange={(e) => setName(e.target.value)} className="flex-1" />
          <Select value={level} onChange={(e) => setLevel(e.target.value)} className="sm:w-44">
            {Object.entries(LANGUAGE_LEVEL_LABELS).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
          </Select>
          <Button type="submit" variant="secondary" loading={adding}>Ajouter</Button>
        </form>
      )}
    </SectionCard>
  );
}
