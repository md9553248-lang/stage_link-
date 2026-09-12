export function Field({ label, htmlFor, error, children, hint }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={htmlFor} className="text-sm font-medium text-ink-900">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <span className="text-xs text-ink-500">{hint}</span>}
      {error && <span className="text-xs text-danger-500">{error}</span>}
    </div>
  );
}

export function Input({ icon: Icon, className = "", error, ...props }) {
  return (
    <div className="relative">
      {Icon && (
        <Icon
          size={17}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300"
        />
      )}
      <input
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-300
          outline-none transition-colors focus:border-primary-600
          ${Icon ? "pl-10" : ""} ${error ? "border-danger-500" : "border-mist-200"} ${className}`}
        {...props}
      />
    </div>
  );
}

export function Select({ icon: Icon, className = "", children, ...props }) {
  return (
    <div className="relative">
      {Icon && (
        <Icon
          size={17}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300"
        />
      )}
      <select
        className={`w-full appearance-none rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900
          outline-none transition-colors focus:border-primary-600 ${Icon ? "pl-10" : ""} ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}
