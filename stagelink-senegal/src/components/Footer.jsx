import { Link } from "react-router-dom";
import { Mail, Phone, MapPin } from "lucide-react";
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

function TikTokIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" {...props}>
      <path d="M16.6 5.82c-.9-.63-1.5-1.62-1.65-2.75h-3.03v13.6a2.6 2.6 0 1 1-1.86-2.49v-3.1a5.6 5.6 0 1 0 4.89 5.55V9.4a6.9 6.9 0 0 0 4.02 1.28V7.66a4.2 4.2 0 0 1-2.37-1.84Z" />
    </svg>
  );
}

function LinkedinIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" {...props}>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.6c0-1.34-.02-3.06-1.87-3.06-1.87 0-2.16 1.46-2.16 2.96V21h-4V9Z" />
    </svg>
  );
}

function FacebookIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" {...props}>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.9h-2.34V22c4.78-.79 8.44-4.94 8.44-9.94Z" />
    </svg>
  );
}

function InstagramIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" {...props}>
      <path d="M12 2c2.72 0 3.06.01 4.12.06 1.06.05 1.79.22 2.43.47.66.26 1.21.6 1.76 1.15.5.5.9 1.1 1.15 1.76.25.64.42 1.37.47 2.43.05 1.06.06 1.4.06 4.12 0 2.72-.01 3.06-.06 4.12-.05 1.06-.22 1.79-.47 2.43a4.9 4.9 0 0 1-1.15 1.76 4.9 4.9 0 0 1-1.76 1.15c-.64.25-1.37.42-2.43.47-1.06.05-1.4.06-4.12.06-2.72 0-3.06-.01-4.12-.06-1.06-.05-1.79-.22-2.43-.47a4.9 4.9 0 0 1-1.76-1.15 4.9 4.9 0 0 1-1.15-1.76c-.25-.64-.42-1.37-.47-2.43C2.01 15.06 2 14.72 2 12c0-2.72.01-3.06.06-4.12.05-1.06.22-1.79.47-2.43.26-.66.6-1.21 1.15-1.76A4.9 4.9 0 0 1 5.44.54C6.08.29 6.81.12 7.87.07 8.93.02 9.27 0 12 0Zm0 5.35A6.65 6.65 0 1 0 12 18.65 6.65 6.65 0 0 0 12 5.35Zm0 10.97a4.32 4.32 0 1 1 0-8.64 4.32 4.32 0 0 1 0 8.64Zm6.9-11.22a1.55 1.55 0 1 1-3.1 0 1.55 1.55 0 0 1 3.1 0Z" />
    </svg>
  );
}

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
          <div className="flex gap-2 pt-1">
            {[LinkedinIcon, FacebookIcon, InstagramIcon, TikTokIcon].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-700 shadow-soft transition-colors hover:text-primary-700"
                aria-label="Réseau social"
              >
                <Icon size={17} />
              </a>
            ))}
          </div>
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
              <span className="min-w-0 break-all">contact@stagelink.sn</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone size={15} /> +221 33 800 00 00
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={15} /> Dakar, Sénégal
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-mist-200">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-ink-500 sm:flex-row">
          <p>© 2026 StageLink Sénégal. Tous droits réservés.</p>
          <p>Conçu à Dakar 🇸🇳</p>
        </div>
      </div>
    </footer>
  );
}
