import { Sparkles } from "lucide-react";

function missingHint(profile) {
  if (!profile.cvUrl) return "Ajoutez votre CV pour améliorer votre profil.";
  if (!profile.skills?.length) return "Ajoutez vos compétences pour améliorer votre profil.";
  if (!profile.photoUrl) return "Ajoutez une photo de profil pour améliorer votre profil.";
  if (!profile.educations?.length) return "Ajoutez votre formation pour améliorer votre profil.";
  if (!profile.experiences?.length && !profile.projects?.length) return "Ajoutez une expérience ou un projet pour améliorer votre profil.";
  if (!profile.bio) return "Ajoutez une courte biographie pour améliorer votre profil.";
  return null;
}

export default function ProfileCompletion({ profile }) {
  const completion = profile.profileCompletion ?? 0;
  const hint = missingHint(profile);

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-ink-900">Profil complété à {completion}%</span>
      </div>
      <div
        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-mist"
        role="progressbar"
        aria-label="Complétion du profil"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={completion}
      >
        <div
          className="h-full rounded-full bg-primary-600 transition-all duration-700"
          style={{ width: `${completion}%` }}
        />
      </div>
      {hint && completion < 100 && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-accent-100 px-3.5 py-2.5 text-sm text-accent-600">
          <Sparkles size={15} className="mt-0.5 shrink-0" />
          <span>{hint}</span>
        </div>
      )}
    </div>
  );
}
