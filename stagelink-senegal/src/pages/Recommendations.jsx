import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, SlidersHorizontal, X } from "lucide-react";
import JobCard from "../components/JobCard";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import { JobCardSkeleton } from "../components/Loading";
import { Select } from "../components/Input";
import { DOMAINS, REGIONS, JOB_TYPES, WORK_MODES } from "../data/constants";
import { normalizeInternship, labelToTypeCode, labelToWorkModeCode } from "../utils/apiMappers";
import { useFavorites } from "../hooks/useFavorites";
import * as recommendationService from "../services/recommendationService";

const RECO_SORT_OPTIONS = [
  { value: "compatibility", label: "Meilleure compatibilité" },
  { value: "recent", label: "Plus récentes" },
  { value: "deadline", label: "Date limite" },
];

const SCORE_OPTIONS = [0, 30, 50, 70, 80, 90];

export default function Recommendations() {
  const { isFavorite, toggleFavorite } = useFavorites();
  const [filters, setFilters] = useState({ minScore: 0, domain: "", region: "", type: "", workMode: "" });
  const [sort, setSort] = useState("compatibility");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | incomplete | error

  const fetchRecommendations = () => {
    setStatus("loading");
    recommendationService
      .getRecommendedInternships({
        minScore: filters.minScore || undefined,
        domain: filters.domain || undefined,
        region: filters.region || undefined,
        type: filters.type ? labelToTypeCode(filters.type) : undefined,
        workMode: filters.workMode ? labelToWorkModeCode(filters.workMode) : undefined,
        sort,
        limit: 30,
      })
      .then((data) => {
        setResults(data);
        setStatus("success");
      })
      .catch((err) => setStatus(err.status === 400 ? "incomplete" : "error"));
  };

  useEffect(fetchRecommendations, [filters, sort]);

  const resetFilters = () => setFilters({ minScore: 0, domain: "", region: "", type: "", workMode: "" });

  return (
    <div className="container-page py-10 sm:py-12">
      <div className="mb-8">
        <span className="font-mono-tag text-xs uppercase tracking-widest text-primary-700">Pour vous</span>
        <h1 className="mt-2 font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
          🎯 Stages recommandés pour vous
        </h1>
        <p className="mt-2 text-sm text-ink-500 sm:text-base">
          Découvrez les opportunités qui correspondent le mieux à votre profil.
        </p>
      </div>

      {status === "incomplete" ? (
        <EmptyState
          icon={Sparkles}
          title="Votre profil n'est pas encore suffisamment complet"
          description="Complétez votre profil pour recevoir de meilleures recommandations."
          action={<Button as={Link} to="/dashboard/etudiant/profil">Compléter mon profil</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-card border border-mist-200 bg-white p-5 shadow-soft">
              <FilterPanelContent filters={filters} onChange={setFilters} onReset={resetFilters} />
            </div>
          </aside>

          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink-500">
                {status === "success" && (
                  <><span className="font-medium text-ink-900">{results.length}</span> recommandation{results.length > 1 ? "s" : ""}</>
                )}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  className="flex items-center gap-1.5 rounded-full border border-mist-200 bg-white px-3.5 py-2 text-sm font-medium text-ink-900 lg:hidden"
                >
                  <SlidersHorizontal size={15} /> Filtrer
                </button>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="rounded-full border border-mist-200 bg-white px-3.5 py-2 text-sm text-ink-900 outline-none"
                >
                  {RECO_SORT_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
            </div>

            {status === "loading" && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => <JobCardSkeleton key={i} />)}
              </div>
            )}

            {status === "error" && (
              <ErrorState title="Impossible de charger vos recommandations" onRetry={fetchRecommendations} />
            )}

            {status === "success" && results.length === 0 && (
              <EmptyState
                title="Nous n'avons pas encore trouvé d'offre correspondant à votre profil."
                description="Essayez d'élargir vos filtres ou vos préférences de stage."
                action={<Button as={Link} to="/dashboard/etudiant/profil">Modifier mes préférences</Button>}
              />
            )}

            {status === "success" && results.length > 0 && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {results.map(({ internship, score }) => {
                  const job = normalizeInternship(internship);
                  return (
                    <JobCard
                      key={job.id}
                      job={job}
                      favorite={isFavorite(job.id)}
                      onToggleFavorite={toggleFavorite}
                      matchScore={score}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[70] flex flex-col justify-end bg-ink-900/40 backdrop-blur-sm lg:hidden">
          <div className="max-h-[85vh] overflow-y-auto rounded-t-card bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-ink-900">Filtres</h3>
              <button onClick={() => setMobileFiltersOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full text-ink-700 hover:bg-mist">
                <X size={20} />
              </button>
            </div>
            <FilterPanelContent filters={filters} onChange={setFilters} onReset={resetFilters} />
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full rounded-full bg-primary-700 py-3 text-sm font-medium text-white"
            >
              Voir les résultats
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterPanelContent({ filters, onChange, onReset }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-semibold text-ink-900">Filtres</h3>
        <button onClick={onReset} className="text-xs font-medium text-ink-500 hover:text-primary-700">Réinitialiser</button>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-ink-900">Score minimum</span>
        <Select value={filters.minScore} onChange={(e) => onChange({ ...filters, minScore: Number(e.target.value) })}>
          {SCORE_OPTIONS.map((s) => <option key={s} value={s}>{s === 0 ? "Tous les scores" : `${s}%+`}</option>)}
        </Select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-ink-900">Domaine</span>
        <Select value={filters.domain} onChange={set("domain")}>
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
        <span className="text-sm font-medium text-ink-900">Télétravail</span>
        <Select value={filters.workMode} onChange={set("workMode")}>
          <option value="">Tous les modes</option>
          {WORK_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
        </Select>
      </label>
    </div>
  );
}
