import { Link } from "react-router-dom";
import { MapPin, Clock, Heart } from "lucide-react";
import Badge from "./Badge";
import { formatRelativeDays } from "../utils/format";
import { assetUrl } from "../utils/apiMappers";

// matchScore, when provided, must come from the real backend matching
// engine (GET /internships/:id/match or /recommendations/internships) —
// this component never estimates compatibility itself.
export default function JobCard({ job, favorite = false, onToggleFavorite, matchScore = null }) {
  const company = job.company || { name: "Entreprise", initials: "?", color: "var(--color-primary-700)" };

  return (
    <div className="group relative flex flex-col gap-4 rounded-card border border-mist-200 bg-white p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-100 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {company.logoUrl ? (
            <img
              src={assetUrl(company.logoUrl)}
              alt=""
              className="h-11 w-11 shrink-0 rounded-xl border border-mist-200 object-cover"
            />
          ) : (
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-semibold text-white"
              style={{ backgroundColor: company.color }}
            >
              {company.initials}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink-500">{company.name}</p>
            <h3 className="font-display text-base font-semibold leading-snug text-ink-900">
              {job.title}
            </h3>
          </div>
        </div>
        {onToggleFavorite && (
          <button
            onClick={() => onToggleFavorite(job.id)}
            aria-label={favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-300 transition-colors hover:bg-mist hover:text-danger-500"
          >
            <Heart size={16} fill={favorite ? "#C1462F" : "none"} color={favorite ? "#C1462F" : "currentColor"} />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-ink-500">
        <span className="flex items-center gap-1.5">
          <MapPin size={14} /> {job.region}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock size={14} /> {job.duration}
        </span>
        {job.workMode && <span>{job.workMode}</span>}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="primary">{job.domain}</Badge>
        {job.type && <Badge tone="neutral">{job.type}</Badge>}
        {job.isNew && <Badge tone="accent">Nouveau</Badge>}
        {job.isPopular && <Badge tone="neutral">Populaire</Badge>}
        {matchScore != null && (
          <span className="ml-auto font-mono-tag text-xs font-medium text-primary-700">
            🎯 {matchScore}% compatible
          </span>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-mist-200 pt-4">
        <span className="text-xs text-ink-300">
          {formatRelativeDays(job.postedDaysAgo)}
        </span>
        <Link
          to={`/stages/${job.id}`}
          className="text-sm font-medium text-primary-700 transition-colors group-hover:text-primary-900"
        >
          Voir l'offre →
        </Link>
      </div>
    </div>
  );
}
