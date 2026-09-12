import { useState } from "react";
import { Search } from "lucide-react";
import { candidates } from "../../data/companyDashboard";
import { Input } from "../../components/Input";
import EmptyState from "../../components/EmptyState";
import { Users } from "lucide-react";

export default function CompanyCandidates() {
  const [query, setQuery] = useState("");

  const filtered = candidates.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.skills.some((s) => s.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-ink-900">Candidats</h2>
      <p className="mt-1 text-sm text-ink-500">Parcourez les profils d'étudiants inscrits sur la plateforme.</p>

      <div className="mt-5 max-w-md">
        <Input icon={Search} placeholder="Rechercher par nom ou compétence…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {filtered.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <div key={c.id} className="rounded-card border border-mist-200 bg-white p-5 shadow-soft">
              <p className="font-medium text-ink-900">{c.name}</p>
              <p className="text-sm text-ink-500">{c.program}</p>
              <p className="mt-1 text-xs text-ink-300">{c.school} · {c.region}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {c.skills.map((s) => (
                  <span key={s} className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-ink-700">{s}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState icon={Users} title="Aucun candidat trouvé" />
        </div>
      )}
    </div>
  );
}
