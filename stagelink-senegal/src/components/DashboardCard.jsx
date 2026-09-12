export default function DashboardCard({ label, value, icon: Icon, tone = "primary" }) {
  const tones = {
    primary: "bg-primary-100 text-primary-700",
    accent: "bg-accent-100 text-accent-600",
    neutral: "bg-mist text-ink-700",
  };

  return (
    <div className="rounded-card border border-mist-200 bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-ink-500">{label}</span>
        {Icon && (
          <span className={`flex h-9 w-9 items-center justify-center rounded-full ${tones[tone]}`}>
            <Icon size={16} />
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-3xl font-semibold text-ink-900">{value}</p>
    </div>
  );
}
