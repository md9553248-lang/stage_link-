import { X } from "lucide-react";

export default function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink-900/40 backdrop-blur-sm p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-card bg-white p-6 shadow-lift sm:rounded-card animate-[fadeIn_0.15s_ease]">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-lg font-semibold text-ink-900">{title}</h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-500 hover:bg-mist"
            aria-label="Fermer"
          >
            <X size={18} />
          </button>
        </div>
        <div className="mt-3 text-sm leading-relaxed text-ink-500">{children}</div>
        {footer && <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>}
      </div>
    </div>
  );
}
