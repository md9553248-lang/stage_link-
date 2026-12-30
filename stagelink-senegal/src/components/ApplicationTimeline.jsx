import { Mail, Eye, Clock, CheckCircle2, XCircle, Undo2, FileText, CalendarCheck, CalendarX } from "lucide-react";

const EVENT_META = {
  CREATED: { icon: Mail, label: "Demande envoyée", color: "text-ink-500" },
  VIEWED: { icon: Eye, label: "Demande consultée", color: "text-primary-700" },
  REVIEWING: { icon: Clock, label: "En cours d'examen", color: "text-accent-600" },
  PRESELECTED: { icon: Clock, label: "Présélectionnée", color: "text-accent-600" },
  INTERVIEW: { icon: Clock, label: "Entretien proposé", color: "text-accent-600" },
  INTERVIEW_ACCEPTED: { icon: CalendarCheck, label: "Entretien accepté par l'étudiant", color: "text-primary-700" },
  INTERVIEW_DECLINED: { icon: CalendarX, label: "Entretien refusé par l'étudiant", color: "text-danger-500" },
  ACCEPTED: { icon: CheckCircle2, label: "Demande acceptée", color: "text-primary-700" },
  REJECTED: { icon: XCircle, label: "Demande refusée", color: "text-danger-500" },
  WITHDRAWN: { icon: Undo2, label: "Retirée par l'étudiant", color: "text-ink-500" },
};

const STATUS_LABELS = {
  PENDING: "Nouvelle",
  REVIEWING: "Étudiée",
  PRESELECTED: "Présélectionnée",
  INTERVIEW: "Entretien",
  ACCEPTED: "Acceptée",
  REJECTED: "Refusée",
  WITHDRAWN: "Retirée",
};

export default function ApplicationTimeline({ history = [], showActor = false }) {
  if (history.length === 0) return null;

  return (
    <div className="flex flex-col gap-4">
      {history.map((event, i) => {
        const meta = EVENT_META[event.status] || { icon: FileText, label: event.status, color: "text-ink-500" };
        const label = event.previousStatus && STATUS_LABELS[event.status]
          ? `${STATUS_LABELS[event.previousStatus] || event.previousStatus} → ${STATUS_LABELS[event.status]}`
          : meta.label;
        return (
          <div key={event.id || i} className="flex items-start gap-3">
            <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mist ${meta.color}`}>
              <meta.icon size={13} />
            </span>
            <div>
              <p className="text-sm font-medium text-ink-900">{label}</p>
              {event.note && <p className="text-xs text-ink-500">{event.note}</p>}
              {showActor && event.changedBy && (
                <p className="text-xs text-ink-400">
                  Par {event.changedBy.email
                    || (event.changedBy.role === "COMPANY" ? "l'entreprise" : event.changedBy.role === "STUDENT" ? "vous" : "l'équipe")}
                </p>
              )}
              <p className="text-xs text-ink-300">
                {new Date(event.createdAt).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
