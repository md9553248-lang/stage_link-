const TONES = {
  neutral: "bg-mist text-ink-700",
  primary: "bg-primary-100 text-primary-900",
  accent: "bg-accent-100 text-accent-600",
  success: "bg-primary-100 text-primary-700",
  danger: "bg-danger-100 text-danger-500",
};

export default function Badge({ tone = "neutral", children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium font-mono-tag tracking-tight ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
