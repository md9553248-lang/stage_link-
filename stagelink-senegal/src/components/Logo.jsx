import { Link } from "react-router-dom";

export default function Logo({ withTagline = true, className = "", compact = false, onClick }) {
  return (
    <Link to="/" onClick={onClick} className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-700 text-paper shadow-soft">
        <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
          <path
            d="M9 20.5L16 9L23 20.5"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="24" r="1.8" fill="#D98E2B" />
        </svg>
      </span>
      <span className={`leading-none ${compact ? "hidden" : ""}`}>
        <span className="block font-display text-lg font-semibold text-ink-900">
          StageLink
        </span>
        {withTagline && (
          <span className="block font-mono-tag text-[10px] uppercase tracking-widest text-primary-700">
            Sénégal
          </span>
        )}
      </span>
    </Link>
  );
}
