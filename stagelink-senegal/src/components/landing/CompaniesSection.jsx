import { Link } from "react-router-dom";
import { FilePlus2, Inbox, Users, ClipboardList, LineChart } from "lucide-react";
import Button from "../Button";

const FEATURES = [
  { icon: FilePlus2, text: "Publication d'offres" },
  { icon: Inbox, text: "Réception des candidatures" },
  { icon: Users, text: "Recherche de profils" },
  { icon: ClipboardList, text: "Gestion des candidats" },
  { icon: LineChart, text: "Suivi des stages" },
];

export default function CompaniesSection() {
  return (
    <section className="container-page py-16 sm:py-20">
      <div className="grid gap-10 rounded-card bg-ink-900 p-8 text-paper sm:p-12 lg:grid-cols-2 lg:items-center lg:gap-16">
        <ul className="order-2 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:order-1">
          {FEATURES.map((f) => (
            <li
              key={f.text}
              className="flex items-center gap-3 rounded-xl bg-white/5 p-4 ring-1 ring-white/10"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-primary-100">
                <f.icon size={17} />
              </span>
              <span className="text-sm font-medium text-paper/90">{f.text}</span>
            </li>
          ))}
        </ul>

        <div className="order-1 lg:order-2">
          <span className="font-mono-tag text-xs uppercase tracking-widest text-primary-100">
            Pour les entreprises
          </span>
          <h2 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">Trouvez vos futurs talents</h2>
<<<<<<< HEAD
          <Button as={Link} to="/inscription/entreprise" variant="secondary" className="mt-7">
=======
<<<<<<< HEAD
          <Button as={Link} to="/inscription/entreprise" variant="secondary" className="mt-7">
=======
          <Button as={Link} to="/inscription/entreprise" variant="accent" className="mt-7">
>>>>>>> f2f78fdb910351ecccfba3c7d1e8190f1b940470
>>>>>>> origin/main
            Publier une offre
          </Button>
        </div>
      </div>
    </section>
  );
}
