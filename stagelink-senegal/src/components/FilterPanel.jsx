import { REGIONS, DOMAINS, JOB_TYPES, DURATIONS, WORK_MODES } from "../data/constants";
import { Select } from "./Input";
import { RotateCcw } from "lucide-react";

export default function FilterPanel({ filters, onChange, onReset }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-semibold text-ink-900">Filtres</h3>
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs font-medium text-ink-500 hover:text-primary-700"
        >
          <RotateCcw size={13} /> Réinitialiser
        </button>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-ink-900">Domaine</span>
        <Select value={filters.domaine} onChange={set("domaine")}>
          <option value="">Tous les domaines</option>
          {DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
        </Select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-ink-900">Région</span>
        <Select value={filters.region} onChange={set("region")}>
          <option value="">Toutes les régions</option>
          {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </Select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-ink-900">Type de stage</span>
        <Select value={filters.type} onChange={set("type")}>
          <option value="">Tous les types</option>
          {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </Select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-ink-900">Durée</span>
        <Select value={filters.duree} onChange={set("duree")}>
          <option value="">Toutes les durées</option>
          {DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
        </Select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-ink-900">Télétravail</span>
        <Select value={filters.mode} onChange={set("mode")}>
          <option value="">Tous les modes</option>
          {WORK_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
        </Select>
      </label>
    </div>
  );
}
