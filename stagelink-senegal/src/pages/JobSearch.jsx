import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X, SearchX, Search } from "lucide-react";
import JobCard from "../components/JobCard";
import FilterPanel from "../components/FilterPanel";
import Pagination from "../components/Pagination";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import { JobCardSkeleton } from "../components/Loading";
import { Input } from "../components/Input";
import Button from "../components/Button";
import { useFavorites } from "../hooks/useFavorites";
import { SORT_OPTIONS } from "../data/constants";
import * as internshipService from "../services/internshipService";
import { normalizeInternship, labelToTypeCode, labelToWorkModeCode } from "../utils/apiMappers";

const PAGE_SIZE = 6;
const SUGGESTIONS = ["Développement web", "Marketing digital", "Réseaux", "Comptabilité", "Communication", "Gestion"];

export default function JobSearch() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("recent");
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const { isFavorite, toggleFavorite, isStudent } = useFavorites();

  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, pages: 0 });
  const [status, setStatus] = useState("loading"); // loading | success | error
  const requestId = useRef(0);

  const filters = {
    q: searchParams.get("q") || "",
    region: searchParams.get("region") || "",
    domaine: searchParams.get("domaine") || "",
    type: searchParams.get("type") || "",
    duree: searchParams.get("duree") || "",
    mode: searchParams.get("mode") || "",
  };

  useEffect(() => {
    setSearchQuery(filters.q);
  }, [filters.q]);

  const updateFilters = (next) => {
    const params = new URLSearchParams();
    Object.entries(next).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    setSearchParams(params);
    setPage(1);
  };

  const resetFilters = () =>
    updateFilters({ q: filters.q, region: "", domaine: "", type: "", duree: "", mode: "" });

  const fetchJobs = useCallback(() => {
    const currentRequestId = ++requestId.current;
    setStatus("loading");
    internshipService
      .search({
        search: filters.q || undefined,
        region: filters.region || undefined,
        domain: filters.domaine || undefined,
        type: filters.type ? labelToTypeCode(filters.type) : undefined,
        duration: filters.duree || undefined,
        workMode: filters.mode ? labelToWorkModeCode(filters.mode) : undefined,
        page,
        limit: PAGE_SIZE,
        sort: sortBy,
      })
      .then((res) => {
        if (requestId.current !== currentRequestId) return;
        setJobs((res.data || []).map(normalizeInternship));
        setPagination(res.pagination || { total: 0, pages: 0 });
        setStatus("success");
      })
      .catch(() => {
        if (requestId.current === currentRequestId) setStatus("error");
      });
  }, [filters.q, filters.region, filters.domaine, filters.type, filters.duree, filters.mode, page, sortBy]);

  useEffect(() => {
    fetchJobs();
    return () => {
      requestId.current += 1;
    };
  }, [fetchJobs]);

  const handleToggleFavorite = (jobId) => {
    if (!isStudent) {
      navigate("/connexion");
      return;
    }
    toggleFavorite(jobId);
  };

  return (
    <div className="container-page py-10 sm:py-12">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
          Trouvez le stage qui vous correspond
        </h1>
        <form
          className="mt-5 flex max-w-xl gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            updateFilters({ ...filters, q: searchQuery.trim() });
          }}
        >
          <div className="min-w-0 flex-1">
            <Input
              icon={Search}
              placeholder="Rechercher un poste, une compétence, une entreprise…"
              aria-label="Rechercher une offre de stage"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>
          <Button type="submit" icon={Search}>Rechercher</Button>
        </form>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-ink-500">Suggestions populaires :</span>
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => updateFilters({ ...filters, q: s })}
              className="rounded-full border border-mist-200 bg-white px-3 py-1 text-xs font-medium text-ink-700 transition-colors hover:border-primary-600 hover:text-primary-700"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-card border border-mist-200 bg-white p-5 shadow-soft">
            <FilterPanel filters={filters} onChange={updateFilters} onReset={resetFilters} />
          </div>
        </aside>

        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-500">
              {status === "success" && (
                <>
                  <span className="font-medium text-ink-900">{pagination.total}</span> offre
                  {pagination.total > 1 ? "s" : ""} disponible{pagination.total > 1 ? "s" : ""}
                </>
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
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
                className="rounded-full border border-mist-200 bg-white px-3.5 py-2 text-sm text-ink-900 outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>Trier par {opt.label.toLowerCase()}</option>
                ))}
              </select>
            </div>
          </div>

          {status === "loading" && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <JobCardSkeleton key={i} />)}
            </div>
          )}

          {status === "error" && (
            <ErrorState
              title="Impossible de charger les offres"
              description="Vérifiez votre connexion et réessayez."
              onRetry={fetchJobs}
            />
          )}

          {status === "success" && jobs.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  favorite={isFavorite(job.id)}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          )}

          {status === "success" && jobs.length === 0 && (
            <EmptyState
              icon={SearchX}
              title="Aucune offre ne correspond à votre recherche"
              description="Essayez d'élargir vos filtres ou de modifier vos mots-clés."
              action={
                <button onClick={resetFilters} className="text-sm font-medium text-primary-700 hover:text-primary-900">
                  Réinitialiser les filtres
                </button>
              }
            />
          )}

          {status === "success" && pagination.pages > 1 && (
            <div className="mt-10">
              <Pagination page={page} totalPages={pagination.pages} onChange={setPage} />
            </div>
          )}
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[70] flex flex-col justify-end bg-ink-900/40 backdrop-blur-sm lg:hidden">
          <div className="max-h-[85vh] overflow-y-auto rounded-t-card bg-white p-6 animate-[slideUp_0.2s_ease]">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-ink-900">Filtres</h3>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-ink-700 hover:bg-mist"
              >
                <X size={20} />
              </button>
            </div>
            <FilterPanel filters={filters} onChange={updateFilters} onReset={resetFilters} />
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
