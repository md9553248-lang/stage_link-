import { Link } from "react-router-dom";
import { Target, Users2, HeartHandshake } from "lucide-react";
import Button from "../components/Button";
import HeroIllustration from "../components/landing/HeroIllustration";

const VALUES = [
  { icon: Target, title: "Notre mission", text: "Réduire la distance entre les talents sénégalais et les entreprises qui les recherchent, partout dans le pays." },
  { icon: Users2, title: "Pour qui", text: "Étudiants en recherche de stage et entreprises souhaitant repérer les talents de demain, dès la formation." },
  { icon: HeartHandshake, title: "Notre approche", text: "Une plateforme simple, transparente et pensée pour le contexte sénégalais, du premier profil au premier jour de stage." },
];

export default function About() {
  return (
    <div className="container-page py-14 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink-900 sm:text-4xl">
            À propos de StageLink Sénégal
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-500">
            StageLink Sénégal est né d'un constat simple : trouver un stage pertinent
            reste souvent difficile pour les étudiants, tandis que les entreprises
            peinent à repérer les bons profils. Notre plateforme connecte les deux
            mondes de façon directe, moderne et adaptée au marché sénégalais.
          </p>
          <Button as={Link} to="/inscription" className="mt-7">Rejoindre StageLink</Button>
        </div>
        <div className="mx-auto w-full max-w-sm">
          <HeroIllustration />
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-3">
        {VALUES.map((v) => (
          <div key={v.title} className="rounded-card border border-mist-200 bg-white p-6 shadow-soft">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-primary-700">
              <v.icon size={18} />
            </span>
            <h3 className="mt-4 font-display text-base font-semibold text-ink-900">{v.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">{v.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
