import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import JobCard from "../JobCard";
import Button from "../Button";
import { JobCardSkeleton } from "../Loading";
import { useFavorites } from "../../hooks/useFavorites";
import * as internshipService from "../../services/internshipService";
import { normalizeInternship } from "../../utils/apiMappers";

export default function PopularJobs() {
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite, isStudent } = useFavorites();
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    internshipService
      .search({ limit: 6, sort: "recent" })
      .then((res) => {
        setJobs((res.data || []).map(normalizeInternship));
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  }, []);

  const handleToggleFavorite = (jobId) => {
    if (!isStudent) {
      navigate("/connexion");
      return;
    }
    toggleFavorite(jobId);
  };

  if (status === "error" || (status === "success" && jobs.length === 0)) return null;

  return (
    <section className="container-page py-16 sm:py-20">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono-tag text-xs uppercase tracking-widest text-primary-700">
            Offres du moment
          </span>
          <h2 className="mt-2 font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
            Les opportunités du moment
          </h2>
          <p className="mt-2 text-sm text-ink-500 sm:text-base">
            Découvrez les offres qui correspondent à votre profil.
          </p>
        </div>
        <Button as={Link} to="/stages" variant="secondary" icon={ArrowRight} iconPosition="right">
          Voir toutes les offres
        </Button>
      </div>

      <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {status === "loading"
          ? Array.from({ length: 6 }).map((_, i) => <JobCardSkeleton key={i} />)
          : jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                favorite={isFavorite(job.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
      </div>
    </section>
  );
}
