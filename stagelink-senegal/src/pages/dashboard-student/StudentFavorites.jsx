import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import JobCard from "../../components/JobCard";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import { Spinner } from "../../components/Loading";
import Button from "../../components/Button";
import { normalizeInternship } from "../../utils/apiMappers";
import { useFavorites } from "../../hooks/useFavorites";
import * as favoriteService from "../../services/favoriteService";

export default function StudentFavorites() {
  const { isFavorite, toggleFavorite, refresh } = useFavorites();
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState("loading");

  const fetchFavorites = () => {
    setStatus("loading");
    favoriteService
      .list()
      .then((favorites) => {
        setJobs(favorites.filter((f) => f.internship).map((f) => normalizeInternship(f.internship)));
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(fetchFavorites, []);

  const handleToggle = async (jobId) => {
    await toggleFavorite(jobId);
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
    refresh();
  };

  if (status === "loading") {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size={26} />
      </div>
    );
  }

  if (status === "error") {
    return <ErrorState title="Impossible de charger vos favoris" onRetry={fetchFavorites} />;
  }

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-ink-900">Mes offres favorites</h2>
      <p className="mt-1 text-sm text-ink-500">Les offres que vous avez enregistrées pour plus tard.</p>

      {jobs.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} favorite={isFavorite(job.id)} onToggleFavorite={handleToggle} />
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState
            icon={Heart}
            title="Vous n'avez encore aucune offre favorite."
            description="Enregistrez les offres qui vous intéressent pour les retrouver ici."
            action={<Button as={Link} to="/stages">Découvrir les stages</Button>}
          />
        </div>
      )}
    </div>
  );
}
