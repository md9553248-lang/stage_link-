import { Plus } from "lucide-react";

export default function SectionCard({ icon: Icon, title, canEdit, onAdd, addLabel = "Ajouter", children, isEmpty, emptyLabel }) {
  return (
    <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-primary-700">
            <Icon size={15} />
          </span>
          <h3 className="font-display text-base font-semibold text-ink-900">{title}</h3>
        </div>
        {canEdit && onAdd && (
          <button
            onClick={onAdd}
            className="flex items-center gap-1 rounded-full border border-mist-200 px-3 py-1.5 text-xs font-medium text-primary-700 transition-colors hover:border-primary-600 hover:bg-primary-50"
          >
            <Plus size={13} /> {addLabel}
          </button>
        )}
      </div>

      {isEmpty && <p className="text-sm text-ink-500">{emptyLabel}</p>}
      {/* Children (including modals rendered by the caller) always mount,
          even when the visible list is empty — a modal that only exists
          inside a display:none branch would never actually appear when
          opened, since fixed-position elements are still hidden by an
          ancestor's display:none. The empty list itself simply renders
          nothing here, so no empty box appears below the message above. */}
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}
