import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import * as companyService from "../services/companyService";
import ErrorState from "../components/ErrorState";
import { PageSkeleton } from "../components/Loading";
import CompanyCard from "../components/CompanyCard";
import { Input } from "../components/Input";
import EmptyState from "../components/EmptyState";

export default function Companies() {
  const [query, setQuery] = useState("");

  const [companies, setCompanies] = useState([]);
  const [status, setStatus] = useState("loading");

  const fetchData = () => {
    setStatus("loading");
    companyService
      .list()
      .then((data) => { setCompanies(data); setStatus("success"); })
      .catch(() => setStatus("error"));
  };
  useEffect(fetchData, []);

  const normalizedQuery = query.trim().toLocaleLowerCase("fr");
  const filtered = companies.filter((company) =>
    [company.name, company.sector, company.location, company.description]
      .filter(Boolean)
      .some((value) => value.toLocaleLowerCase("fr").includes(normalizedQuery))
  );

  return (
    <div className="container-page py-10 sm:py-12">
      <div className="mb-8 max-w-xl">
        <h1 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
          Entreprises partenaires
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          Découvrez les entreprises qui recrutent des stagiaires sur StageLink Sénégal.
        </p>
        <div className="mt-5">
          <Input
            icon={Search}
            placeholder="Rechercher une entreprise ou un secteur…"
            aria-label="Rechercher une entreprise"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {status === "success" && (
          <p className="mt-3 text-sm text-ink-500" aria-live="polite">
            {filtered.length} entreprise{filtered.length > 1 ? "s" : ""}
          </p>
        )}
      </div>

      {status === "loading" ? (
        <PageSkeleton />
      ) : status === "error" ? (
        <ErrorState title="Impossible de charger les entreprises" onRetry={fetchData} />
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => <CompanyCard key={c.id} company={c} />)}
        </div>
      ) : (
        <EmptyState title="Aucune entreprise trouvée" description="Essayez un autre mot-clé." />
      )}
    </div>
  );
}
