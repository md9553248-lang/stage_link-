import Reveal from "../components/Reveal";
import { Link } from "react-router-dom";
import {
  UserRoundPlus, SearchCheck, SendHorizonal, Trophy,
  Building2, FilePlus2, Inbox, Handshake, GraduationCap,
} from "lucide-react";
import Button from "../components/Button";

const STUDENT_STEPS = [
  { icon: UserRoundPlus, title: "Crée ton profil", description: "Renseigne ta formation, tes compétences et tes centres d'intérêt en quelques minutes." },
  { icon: SearchCheck, title: "Recherche une opportunité", description: "Filtre les offres par région, domaine et type de stage pour trouver ce qui te correspond." },
  { icon: SendHorizonal, title: "Postule", description: "Envoie ta candidature avec ton CV en un clic et suis son évolution depuis ton tableau de bord." },
  { icon: Trophy, title: "Décroche ton stage", description: "Échange avec les recruteurs, passe tes entretiens et signe ta convention de stage." },
];

const COMPANY_STEPS = [
  { icon: Building2, title: "Crée ton espace", description: "Présente ton entreprise, son secteur d'activité et sa culture aux futurs stagiaires." },
  { icon: FilePlus2, title: "Publie ton offre", description: "Décris le poste, les missions et le profil recherché en quelques minutes." },
  { icon: Inbox, title: "Reçois les candidatures", description: "Consulte les profils, leur score de compatibilité et échange directement avec eux." },
  { icon: Handshake, title: "Trouve ton talent", description: "Sélectionne ton stagiaire et démarre la collaboration en toute confiance." },
];

export default function HowItWorksPage() {
  return (
    <div className="container-page py-14 sm:py-20">
      <div className="mx-auto max-w-xl text-center">
        <span className="font-mono-tag text-xs uppercase tracking-widest text-primary-700">Le parcours</span>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">
          Comment ça marche
        </h1>
        <p className="mt-3 text-ink-500">
          StageLink Sénégal simplifie la mise en relation entre étudiants et entreprises, étape par étape.
        </p>
      </div>

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> origin/main
      <Reveal>
        <TimelineBlock
          icon={GraduationCap}
          title="Pour les étudiants"
          steps={STUDENT_STEPS}
          cta={{ to: "/inscription", label: "Créer mon profil" }}
        />
      </Reveal>
      <Reveal>
        <TimelineBlock
          icon={Building2}
          title="Pour les entreprises"
          steps={COMPANY_STEPS}
          cta={{ to: "/inscription/entreprise", label: "Publier une offre" }}
          accent
        />
      </Reveal>
<<<<<<< HEAD
=======
=======
      <TimelineBlock
        icon={GraduationCap}
        title="Pour les étudiants"
        steps={STUDENT_STEPS}
        cta={{ to: "/inscription", label: "Créer mon profil" }}
      />
      <TimelineBlock
        icon={Building2}
        title="Pour les entreprises"
        steps={COMPANY_STEPS}
        cta={{ to: "/inscription/entreprise", label: "Publier une offre" }}
        accent
      />
>>>>>>> f2f78fdb910351ecccfba3c7d1e8190f1b940470
>>>>>>> origin/main
    </div>
  );
}

function TimelineBlock({ icon: Icon, title, steps, cta, accent }) {
  return (
    <div className="mx-auto mt-16 max-w-4xl">
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-full ${accent ? "bg-accent-100 text-accent-600" : "bg-primary-100 text-primary-700"}`}>
          <Icon size={19} />
        </span>
        <h2 className="font-display text-xl font-semibold text-ink-900">{title}</h2>
      </div>

      <div className="relative mt-8">
        <div className="absolute left-6 top-2 bottom-2 hidden w-px bg-mist-200 sm:block" />
        <div className="flex flex-col gap-6">
          {steps.map((step, i) => (
            <div key={step.title} className="relative flex gap-5">
              <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-mist-200 bg-white shadow-soft">
                <step.icon size={20} className={accent ? "text-accent-600" : "text-primary-700"} />
              </div>
              <div className="flex-1 rounded-card border border-mist-200 bg-white p-5 shadow-soft">
                <span className="font-mono-tag text-xs text-accent-600">0{i + 1}</span>
                <h3 className="mt-1 font-display text-base font-semibold text-ink-900">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Button as={Link} to={cta.to} variant={accent ? "accent" : "primary"} className="mt-7">
        {cta.label}
      </Button>
    </div>
  );
}
