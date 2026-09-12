import { Link } from "react-router-dom";
import { ArrowRight, Rocket } from "lucide-react";
import Button from "../Button";
import HeroIllustration from "./HeroIllustration";

const STATS = [
  { value: "2 500+", label: "étudiants" },
  { value: "350+", label: "entreprises" },
  { value: "1 200+", label: "stages" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="container-page grid gap-14 pt-16 pb-16 lg:grid-cols-2 lg:items-center lg:gap-10 lg:pt-24 lg:pb-24">
        <div className="animate-[fadeIn_0.5s_ease]">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary-100 px-3.5 py-1.5 text-xs font-medium font-mono-tag uppercase tracking-widest text-primary-700">
            <Rocket size={13} /> La nouvelle génération de stagiaires
          </span>

          <h1 className="mt-6 font-display text-[2.6rem] font-semibold leading-[1.05] tracking-tight text-ink-900 sm:text-5xl lg:text-[3.6rem]">
            Trouve ton stage.
            <br />
            Construis ton avenir.
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-ink-500 sm:text-lg">
            StageLink connecte les étudiants sénégalais aux entreprises à la
            recherche de nouveaux talents — pour trouver un stage, simplement.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button as={Link} to="/stages" size="lg" icon={ArrowRight} iconPosition="right">
              Trouver un stage
            </Button>
            <Button as={Link} to="/inscription" variant="secondary" size="lg">
              Publier une offre
            </Button>
          </div>

          <div className="mt-11 flex gap-8 border-t border-mist-200 pt-7">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
                  {stat.value}
                </p>
                <p className="text-sm text-ink-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md animate-[fadeIn_0.6s_ease] lg:max-w-none">
          <HeroIllustration />
        </div>
      </div>
    </section>
  );
}
