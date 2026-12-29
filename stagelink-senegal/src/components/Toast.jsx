import { CheckCircle2, AlertCircle, X } from "lucide-react";

export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  const isError = toast.type === "error";

  return (
    <div className="fixed bottom-5 left-1/2 z-[70] w-[calc(100%-2.5rem)] max-w-sm -translate-x-1/2 sm:left-auto sm:right-5 sm:translate-x-0">
      <div
        role={isError ? "alert" : "status"}
        aria-live={isError ? "assertive" : "polite"}
        aria-atomic="true"
        className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 shadow-lift ${
          isError ? "border-danger-100 bg-white" : "border-primary-100 bg-white"
        }`}
      >
        {isError ? (
          <AlertCircle size={18} className="shrink-0 text-danger-500" />
        ) : (
          <CheckCircle2 size={18} className="shrink-0 text-primary-700" />
        )}
        <p className="flex-1 text-sm text-ink-900">{toast.message}</p>
        <button type="button" onClick={onClose} className="text-ink-300 hover:text-ink-700" aria-label="Fermer">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
