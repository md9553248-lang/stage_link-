import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import Badge from "./Badge";
import { jobs } from "../data/jobs";

export default function CompanyCard({ company }) {
  const openRoles = jobs.filter((j) => j.companyId === company.id).length;

  return (
    <Link
      to={`/entreprises/${company.id}`}
      className="group flex flex-col gap-4 rounded-card border border-mist-200 bg-white p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div className="flex items-center gap-3">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-base font-semibold text-white"
          style={{ backgroundColor: company.color }}
        >
          {company.initials}
        </span>
        <div>
          <h3 className="font-display text-base font-semibold text-ink-900">
            {company.name}
          </h3>
          <p className="flex items-center gap-1 text-sm text-ink-500">
            <MapPin size={13} /> {company.location}
          </p>
        </div>
      </div>

      <p className="line-clamp-2 text-sm leading-relaxed text-ink-500">
        {company.description}
      </p>

      <div className="mt-auto flex items-center justify-between border-t border-mist-200 pt-4">
        <Badge tone="neutral">{company.sector}</Badge>
        <span className="text-sm font-medium text-primary-700">
          {openRoles} offre{openRoles > 1 ? "s" : ""} active{openRoles > 1 ? "s" : ""}
        </span>
      </div>
    </Link>
  );
}
