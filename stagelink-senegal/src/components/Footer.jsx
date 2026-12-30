import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import Logo from "./Logo";

const COLUMNS = [
  {
    title: "Plateforme",
    links: [
      { label: "Trouver un stage", to: "/stages" },
      { label: "Entreprises", to: "/entreprises" },
      { label: "Comment ça marche", to: "/comment-ca-marche" },
      { label: "À propos", to: "/a-propos" },
    ],
  },
  {
    title: "Étudiants",
    links: [
      { label: "Créer un profil", to: "/inscription" },
      { label: "Mes candidatures", to: "/dashboard/etudiant/candidatures" },
      { label: "Mes favoris", to: "/dashboard/etudiant/favoris" },
    ],
  },
  {
    title: "Entreprises",
    links: [
      { label: "Publier une offre", to: "/dashboard/entreprise/publier" },
      { label: "Trouver des candidats", to: "/dashboard/entreprise/candidats" },
      { label: "Gérer mes offres", to: "/dashboard/entreprise/offres" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-mist-200 bg-mist/60">
      <div className="container-page grid grid-cols-2 gap-10 py-14 md:grid-cols-3 lg:grid-cols-5 lg:gap-8">
        <div className="col-span-2 flex flex-col gap-4 lg:col-span-1">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-ink-500">
            La plateforme qui connecte les étudiants sénégalais aux entreprises
            à la recherche de nouveaux talents.
          </p>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title} className="flex flex-col gap-3">
            <h3 className="font-display text-sm font-semibold text-ink-900">
              {col.title}
            </h3>
            <ul className="flex flex-col gap-2.5">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-ink-500 transition-colors hover:text-primary-700"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="flex flex-col gap-3">
          <h3 className="font-display text-sm font-semibold text-ink-900">Contact</h3>
          <ul className="flex flex-col gap-2.5 text-sm text-ink-500">
            <li className="flex items-center gap-2">
              <Mail size={15} className="shrink-0" />
              <a
                href="mailto:contact@stagelink.sn"
                className="min-w-0 break-all transition-colors hover:text-primary-700"
              >
                contact@stagelink.sn
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-mist-200">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-ink-500 sm:flex-row">
          <p>© 2026 StageLink Sénégal. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
