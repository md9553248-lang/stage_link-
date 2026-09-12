import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ChevronLeft, MapPin, Building2, Globe, Mail, Send, Phone, Users as UsersIcon } from "lucide-react";
import VerificationBadge from "../components/VerificationBadge";
import JobCard from "../components/JobCard";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import Button from "../components/Button";
import { Spinner } from "../components/Loading";
import { useFavorites } from "../hooks/useFavorites";
import { useAuth } from "../context/AuthContext";
import { normalizeInternship, initialsFromName, colorFromString } from "../utils/apiMappers";
import * as companyService from "../services/companyService";
import * as internshipService from "../services/internshipService";

export default function CompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite, isStudent } = useFavorites();
  const { isAuthenticated } = useAuth();

  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | notfound | error

  const fetchData = () => {
    setStatus("loading");
    Promise.all([
      companyService.getById(id),
      internshipService.search({ companyId: id, limit: 50 }),
    ])
      .then(([companyData, jobsRes]) => {
        setCompany(companyData);
        setJobs((jobsRes.data || []).map(normalizeInternship));
        setStatus("success");
      })
      .catch((err) => setStatus(err.status === 404 ? "notfound" : "error"));
  };

  useEffect(fetchData, [id]);

  const handleRequestClick = () => {
    if (!isAuthenticated) {
      navigate("/connexion", { state: { from: { pathname: `/entreprises/${id}/demande-stage` } } });
      return;
    }
    navigate(`/entreprises/${id}/demande-stage`);
  };

  if (status === "loading") {
    return (
      <div className="container-page flex min-h-[50vh] items-center justify-center py-16">
        <Spinner size={28} />
      </div>
    );
  }

  if (status === "notfound") {
    return (
      <div className="container-page py-16">
        <EmptyState title="Entreprise introuvable" action={<Button as={Link} to="/entreprises">Retour aux entreprises</Button>} />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="container-page py-16">
        <ErrorState title="Impossible de charger cette entreprise" onRetry={fetchData} />
      </div>
    );
  }

  const initials = initialsFromName(company.name);
  const color = colorFromString(company.id);

  return (
    <div className="container-page py-8 sm:py-12">
      <Link to="/entreprises" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-primary-700">
        <ChevronLeft size={15} /> Retour aux entreprises
      </Link>

      <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-wrap items-start gap-4">
            {company.logoUrl ? (
              <img
                src={company.logoUrl}
                alt={company.name}
                className="h-20 w-20 rounded-2xl border border-mist-200 object-cover shadow-sm"
              />
            ) : (
              <span
                className="flex h-20 w-20 items-center justify-center rounded-2xl text-2xl font-semibold text-white shadow-sm"
                style={{ backgroundColor: color }}
              >
                {initials}
              </span>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl font-semibold text-ink-900">{company.name}</h1>
                <VerificationBadge status={company.verificationStatus} size="md" showUnverified={true} />
              </div>

              {company.slogan && (
                <p className="mt-1 text-sm italic text-ink-600 font-serif">« {company.slogan} »</p>
              )}

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-ink-500">
                {company.location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-ink-400" /> {company.location}
                  </span>
                )}
                {company.sector && (
                  <span className="flex items-center gap-1.5">
                    <Building2 size={14} className="text-ink-400" /> {company.sector}
                  </span>
                )}
                {company.size && (
                  <span className="flex items-center gap-1.5">
                    <UsersIcon size={14} className="text-ink-400" /> {company.size}
                  </span>
                )}
                {company.website && (
                  <a href={company.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary-700 hover:underline">
                    <Globe size={14} /> Site web
                  </a>
                )}
                {company.email && (
                  <a href={`mailto:${company.email}`} className="flex items-center gap-1.5 hover:text-primary-700">
                    <Mail size={14} /> {company.email}
                  </a>
                )}
                {company.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone size={14} className="text-ink-400" /> {company.phone}
                  </span>
                )}
              </div>

              {/* Social links */}
              {(company.linkedinUrl || company.twitterUrl || company.facebookUrl) && (
                <div className="mt-3 flex items-center gap-3 text-ink-400">
                  {company.linkedinUrl && (
                    <a href={company.linkedinUrl} target="_blank" rel="noreferrer" className="text-xs hover:text-primary-600" title="LinkedIn">
                      LinkedIn
                    </a>
                  )}
                  {company.twitterUrl && (
                    <a href={company.twitterUrl} target="_blank" rel="noreferrer" className="text-xs hover:text-primary-600" title="Twitter / X">
                      X
                    </a>
                  )}
                  {company.facebookUrl && (
                    <a href={company.facebookUrl} target="_blank" rel="noreferrer" className="text-xs hover:text-primary-600" title="Facebook">
                      Facebook
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 gap-2">
            {(!isAuthenticated || isStudent) && (
              <Button icon={Send} onClick={handleRequestClick}>
                📩 Demander un stage
              </Button>
            )}
          </div>
        </div>

        {/* Multi-domains */}
        {company.domains && company.domains.length > 0 && (
          <div className="mt-6 border-t border-mist-200 pt-4">
            <p className="text-xs font-medium uppercase tracking-wider text-ink-400">Domaines d'activité</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {company.domains.map((dom) => (
                <span
                  key={dom.id || dom.name}
                  className="inline-flex items-center gap-1 rounded-full bg-mist-100 px-3 py-1 text-xs font-medium text-ink-800"
                >
                  {dom.icon ? `${dom.icon} ` : ""}{dom.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Multi-locations */}
        {company.locations && company.locations.length > 0 && (
          <div className="mt-4 border-t border-mist-200 pt-4">
            <p className="text-xs font-medium uppercase tracking-wider text-ink-400">Implantations & Agences</p>
            <div className="mt-2 flex flex-wrap gap-3">
              {company.locations.map((loc) => (
                <div
                  key={loc.id}
                  className="flex items-center gap-1.5 rounded-xl border border-mist-200 bg-mist-50/50 px-3 py-1.5 text-xs text-ink-700"
                >
                  <MapPin size={12} className="text-primary-600" />
                  <span className="font-medium text-ink-900">{loc.city} ({loc.region})</span>
                  {loc.isHeadquarters && (
                    <span className="rounded bg-primary-100 px-1.5 py-0.5 text-[10px] font-semibold text-primary-700">
                      Siège
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {company.description && (
          <div className="mt-6 border-t border-mist-200 pt-4">
            <p className="text-xs font-medium uppercase tracking-wider text-ink-400">À propos</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-600 whitespace-pre-line">{company.description}</p>
          </div>
        )}
      </div>

      <div className="mt-10">
        <h2 className="font-display text-xl font-semibold text-ink-900">
          Offres actives ({jobs.length})
        </h2>
        {jobs.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} favorite={isFavorite(job.id)} onToggleFavorite={toggleFavorite} />
            ))}
          </div>
        ) : (
          <div className="mt-5">
            <EmptyState title="Aucune offre active pour le moment" description="Vous pouvez tout de même envoyer une demande de stage spontanée à cette entreprise." />
          </div>
        )}
      </div>
    </div>
  );
}
