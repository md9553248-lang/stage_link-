import { useNavigate } from "react-router-dom";
import SearchBar from "../SearchBar";

const EXAMPLES = [
  "Développement web",
  "Marketing digital",
  "Comptabilité",
  "Réseaux",
  "Gestion",
  "Communication",
];

export default function SearchSection() {
  const navigate = useNavigate();

  return (
    <section className="border-y border-mist-200 bg-mist/50">
      <div className="container-page py-14 sm:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
            Trouvez le stage qui vous correspond
          </h2>
        </div>

        <div className="mx-auto mt-8 max-w-3xl">
          <SearchBar />
        </div>

        <div className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-2">
          <span className="text-sm text-ink-500">Populaires :</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={() => navigate(`/stages?q=${encodeURIComponent(ex)}`)}
              className="rounded-full border border-mist-200 bg-white px-3.5 py-1.5 text-sm text-ink-700 transition-colors hover:border-primary-600 hover:text-primary-700"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
