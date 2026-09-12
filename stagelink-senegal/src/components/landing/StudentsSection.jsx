import { Link } from "react-router-dom";
import { UserCircle2, Sparkles, Zap, ListChecks, Wand2 } from "lucide-react";
import Button from "../Button";

const BENEFITS = [
  { icon: UserCircle2, text: "Profil professionnel" },
  { icon: Sparkles, text: "Recherche intelligente" },
  { icon: Zap, text: "Candidature rapide" },
  { icon: ListChecks, text: "Suivi des candidatures" },
  { icon: Wand2, text: "Recommandations personnalisées" },
];

export default function StudentsSection() {
  return (
    <section className="container-page py-16 sm:py-20">
      <div className="grid gap-10 rounded-card border border-mist-200 bg-primary-50 p-8 sm:p-12 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <span className="font-mono-tag text-xs uppercase tracking-widest text-primary-700">
            Pour les étudiants
          </span>
          <h2 className="mt-2 font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
            Ton prochain stage commence ici.
          </h2>
          <Button as={Link} to="/inscription" className="mt-7">
            Créer mon profil
          </Button>
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {BENEFITS.map((b) => (
            <li
              key={b.text}
              className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-soft"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                <b.icon size={17} />
              </span>
              <span className="text-sm font-medium text-ink-900">{b.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
