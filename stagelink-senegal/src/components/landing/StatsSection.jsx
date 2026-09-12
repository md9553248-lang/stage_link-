import { GraduationCap, Building2, FileText, Award } from "lucide-react";
import { useCountUp } from "../../hooks/useCountUp";

const STATS = [
  { icon: GraduationCap, value: 2500, suffix: "+", label: "Étudiants inscrits" },
  { icon: Building2, value: 350, suffix: "+", label: "Entreprises partenaires" },
  { icon: FileText, value: 480, suffix: "+", label: "Offres disponibles" },
  { icon: Award, value: 1200, suffix: "+", label: "Stages réalisés" },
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
        {stat.suffix}
      </p>
      <p className="text-sm text-ink-500">{stat.label}</p>
    </div>
  );
}

export default function StatsSection() {
  return (
    <section className="border-y border-mist-200 bg-mist/50">
      <div className="container-page grid grid-cols-2 gap-8 py-16 sm:py-20 lg:grid-cols-4">
        {STATS.map((stat) => (
          <StatItem key={stat.label} stat={stat} />
        ))}
      </div>
    </section>
  );
}
