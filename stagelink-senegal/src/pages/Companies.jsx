import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import * as companyService from "../services/companyService";
import ErrorState from "../components/ErrorState";
<<<<<<< HEAD
import { PageSkeleton } from "../components/Loading";
=======
<<<<<<< HEAD
import { PageSkeleton } from "../components/Loading";
=======
import { Spinner } from "../components/Loading";
>>>>>>> f2f78fdb910351ecccfba3c7d1e8190f1b940470
>>>>>>> origin/main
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

  const filtered = companies.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      (c.sector || "").toLowerCase().includes(query.toLowerCase())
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
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {status === "loading" ? (
<<<<<<< HEAD
        <PageSkeleton />
=======
<<<<<<< HEAD
        <PageSkeleton />
=======
        <div className="flex justify-center py-12"><Spinner size={28} /></div>
>>>>>>> f2f78fdb910351ecccfba3c7d1e8190f1b940470
>>>>>>> origin/main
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
