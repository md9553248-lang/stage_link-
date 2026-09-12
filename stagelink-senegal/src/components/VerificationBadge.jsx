import { CheckCircle2, Clock, AlertCircle } from "lucide-react";

export default function VerificationBadge({
  status = "UNVERIFIED",
  size = "md", // "sm" | "md" | "lg"
  showUnverified = false,
  className = "",
}) {
  if (status === "VERIFIED") {
    const sizeClasses = {
      sm: "text-[11px] px-2 py-0.5 gap-1",
      md: "text-xs px-2.5 py-1 gap-1.5",
      lg: "text-sm px-3 py-1.5 gap-2",
    };
    const iconSizes = { sm: 12, md: 14, lg: 16 };

    return (
      <span
        className={`inline-flex items-center rounded-full border border-primary-200 bg-primary-50 font-medium text-primary-700 shadow-sm ${
          sizeClasses[size] || sizeClasses.md
        } ${className}`}
        title="Cette entreprise a fait l'objet d'une vérification officielle par StageLink"
      >
        <CheckCircle2 size={iconSizes[size] || 14} className="shrink-0 text-primary-600" />
        <span>Entreprise vérifiée</span>
      </span>
    );
  }

  if (status === "PENDING") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ${className}`}
        title="Demande de vérification en cours d'examen"
      >
        <Clock size={13} className="shrink-0 text-amber-600" />
        <span>Vérification en cours</span>
      </span>
    );
  }

  if (status === "REJECTED" && showUnverified) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 ${className}`}
      >
        <AlertCircle size={13} className="shrink-0 text-red-600" />
        <span>Non vérifiée</span>
      </span>
    );
  }

  if (showUnverified) {
    return (
      <span className={`text-xs text-ink-400 ${className}`}>
        Non vérifiée
      </span>
    );
  }

  return null;
}
