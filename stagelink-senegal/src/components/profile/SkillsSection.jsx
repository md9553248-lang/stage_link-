import { useState, useEffect, useRef } from "react";
import { Sparkles, X, Plus } from "lucide-react";
import SectionCard from "./SectionCard";
import Badge from "../Badge";
import { Input, Select } from "../Input";
import Button from "../Button";
import { SKILL_LEVEL_LABELS } from "../../data/constants";
import * as studentProfileService from "../../services/studentProfileService";
import * as domainService from "../../services/domainService";
import { formatApiError } from "../../utils/formatApiError";

export default function SkillsSection({ studentId, skills, canEdit, onChanged, onError }) {
  const [name, setName] = useState("");
  const [level, setLevel] = useState("INTERMEDIAIRE");
  const [adding, setAdding] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!name.trim() || name.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      domainService
        .searchSkills(name.trim())
        .then((res) => {
          // Exclude already added skills
          const existingNames = new Set(skills.map((s) => s.name.toLowerCase()));
          const filtered = (res || []).filter((s) => !existingNames.has(s.name.toLowerCase()));
          setSuggestions(filtered.slice(0, 6));
        })
        .catch(() => setSuggestions([]));
    }, 200);

    return () => clearTimeout(timer);
  }, [name, skills]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAddSkillName = async (skillName) => {
    if (!skillName.trim()) return;
    setAdding(true);
    try {
      await studentProfileService.addSkill(studentId, { name: skillName.trim(), level });
      setName("");
      setSuggestions([]);
      setShowSuggestions(false);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible d'ajouter cette compétence."));
    } finally {
      setAdding(false);
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    handleAddSkillName(name);
  };

  const handleRemove = async (skillId) => {
    try {
      await studentProfileService.removeSkill(studentId, skillId);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible de retirer cette compétence."));
    }
  };

  return (
    <SectionCard
      icon={Sparkles}
      title="Compétences"
      canEdit={false}
      isEmpty={skills.length === 0 && !canEdit}
      emptyLabel="Aucune compétence renseignée."
    >
      <div className="flex flex-wrap gap-2">
        {skills.map((s) => (
          <Badge key={s.id} tone="primary" className={canEdit ? "pr-1.5" : ""}>
            {s.name} — {SKILL_LEVEL_LABELS[s.level] || s.level}
            {canEdit && (
              <button type="button" onClick={() => handleRemove(s.id)} className="ml-1 rounded-full hover:bg-primary-700/10" aria-label={`Retirer ${s.name}`}>
                <X size={12} />
              </button>
            )}
          </Badge>
        ))}
      </div>

      {canEdit && (
        <div className="mt-4" ref={dropdownRef}>
          <form onSubmit={handleAdd} className="relative flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Input
                placeholder="Ex : Excel, Soins infirmiers, Communication, AutoCAD..."
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
              />

              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-xl border border-mist-200 bg-white p-1.5 shadow-lg">
                  <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-ink-400">
                    Suggestions du catalogue
                  </p>
                  {suggestions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleAddSkillName(s.name)}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm text-ink-800 transition-colors hover:bg-mist-100"
                    >
                      <span>{s.name}</span>
                      <span className="text-xs text-ink-400">
                        {s.category === "TECHNIQUE"
                          ? "Technique"
                          : s.category === "PROFESSIONNELLE"
                          ? "Pro"
                          : s.category === "OUTIL"
                          ? "Outil"
                          : s.category}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Select value={level} onChange={(e) => setLevel(e.target.value)} className="sm:w-44">
              {Object.entries(SKILL_LEVEL_LABELS).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
            </Select>
            <Button type="submit" variant="secondary" loading={adding} icon={Plus}>Ajouter</Button>
          </form>
        </div>
      )}
    </SectionCard>
  );
}

