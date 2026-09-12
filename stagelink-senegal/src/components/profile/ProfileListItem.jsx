import { Pencil, Trash2 } from "lucide-react";

export default function ProfileListItem({ title, subtitle, period, description, canEdit, onEdit, onDelete, extra }) {
  return (
    <div className="group flex items-start justify-between gap-3 border-l-2 border-mist-200 pl-4">
      <div className="min-w-0">
        <p className="font-medium text-ink-900">{title}</p>
        {subtitle && <p className="text-sm text-ink-500">{subtitle}</p>}
        {period && <p className="mt-0.5 font-mono-tag text-xs text-ink-300">{period}</p>}
        {description && <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{description}</p>}
        {extra}
      </div>
      {canEdit && (
        <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button onClick={onEdit} className="flex h-7 w-7 items-center justify-center rounded-full text-ink-500 hover:bg-mist" aria-label="Modifier">
            <Pencil size={13} />
          </button>
          <button onClick={onDelete} className="flex h-7 w-7 items-center justify-center rounded-full text-ink-500 hover:bg-danger-100 hover:text-danger-500" aria-label="Supprimer">
            <Trash2 size={13} />
          </button>
        </div>
      )}
    </div>
  );
}
