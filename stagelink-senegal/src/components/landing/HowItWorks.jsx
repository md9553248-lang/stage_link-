import { UserRoundPlus, SearchCheck, SendHorizonal } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: UserRoundPlus,
    title: "Crée ton profil",
    description: "Présente tes compétences, ta formation et ton expérience.",
  },
  {
    number: "02",
    icon: SearchCheck,
    title: "Trouve ton opportunité",
    description: "Découvre les offres correspondant à ton profil.",
  },
  {
    number: "03",
    icon: SendHorizonal,
    title: "Postule",
    description: "Envoie ta candidature directement depuis la plateforme.",
  },
];

export default function HowItWorks() {
  return (
    <section className="container-page py-16 sm:py-20">
      <div className="mx-auto max-w-xl text-center">
        <span className="font-mono-tag text-xs uppercase tracking-widest text-primary-700">
          Le parcours
        </span>
        <h2 className="mt-2 font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
          Comment ça marche
        </h2>
      </div>

      <div className="relative mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
        <div className="pointer-events-none absolute left-0 right-0 top-9 hidden h-px bg-mist-200 md:block" />
        {STEPS.map((step) => (
          <div key={step.number} className="relative flex flex-col items-center text-center">
            <div className="relative z-10 flex h-[72px] w-[72px] items-center justify-center rounded-full border border-mist-200 bg-white shadow-soft">
              <step.icon size={26} className="text-primary-700" />
            </div>
            <span className="mt-4 font-mono-tag text-xs text-accent-600">{step.number}</span>
            <h3 className="mt-1.5 font-display text-lg font-semibold text-ink-900">
              {step.title}
            </h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-500">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
