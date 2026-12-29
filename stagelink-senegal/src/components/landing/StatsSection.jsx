import { useEffect, useState } from "react";
import api from "../../services/api";
import { GraduationCap, Building2, FileText, Award } from "lucide-react";
import { useCountUp } from "../../hooks/useCountUp";

const STATS = [
  { key: "students", icon: GraduationCap, label: "Étudiants inscrits" },
  { key: "companies", icon: Building2, label: "Entreprises inscrites" },
  { key: "offers", icon: FileText, label: "Offres disponibles" },
  { key: "accepted", icon: Award, label: "Candidatures acceptées" },
];

function StatItem({ stat }) {
  const [ref, value] = useCountUp(stat.value);
  return (
    <div ref={ref} className="flex flex-col items-center gap-3 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 text-primary-700">
        <stat.icon size={20} />
      </span>
      <p className="font-display text-3xl font-semibold text-ink-900 sm:text-4xl">
        {value.toLocaleString("fr-FR")}
      </p>
      <p className="text-sm text-ink-500">{stat.label}</p>
    </div>
  );
}

export default function StatsSection() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api
      .get("/stats")
      .then((res) => setData(res.data.data))
      .catch(() => setData(null));
  }, []);

  // Rien à montrer (serveur injoignable ou base vide) : on masque le bloc.
  if (!data || !Object.values(data).some(Boolean)) return null;

  return (
    <section className="border-y border-mist-200 bg-mist/50">
      <div className="container-page grid grid-cols-2 gap-8 py-16 sm:py-20 lg:grid-cols-4">
        {STATS.map((stat) => (
          <StatItem key={stat.key} stat={{ ...stat, value: data[stat.key] }} />
        ))}
      </div>
    </section>
  );
}
