import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = ["var(--color-primary-700)", "var(--color-accent-500)", "#5B7FA3", "#C1462F", "#8D6E63", "#7B61A8"];

export function PeriodSelect({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="rounded-lg border border-mist-200 bg-white px-3 py-2 text-xs font-medium text-ink-700 outline-none focus:border-primary-600"
      aria-label="Période des statistiques"
    >
      <option value="7d">7 derniers jours</option>
      <option value="30d">30 derniers jours</option>
      <option value="6m">6 derniers mois</option>
      <option value="12m">12 derniers mois</option>
    </select>
  );
}

export function ApplicationTrendChart({ data = [] }) {
  return (
    <div className="h-64 w-full" role="img" aria-label="Évolution des candidatures">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-mist-200)" />
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--color-ink-500)" }} tickFormatter={(date) => date.slice(5)} />
          <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "var(--color-ink-500)" }} />
          <Tooltip formatter={(value) => [value, "Candidatures"]} />
          <Line type="monotone" dataKey="count" stroke="var(--color-primary-700)" strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusBreakdownChart({ data = [] }) {
  if (!data.length) return <p className="py-16 text-center text-sm text-ink-400">Aucune candidature à répartir.</p>;
  return (
    <div className="h-64 w-full" role="img" aria-label="Répartition des statuts de candidatures">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="count" nameKey="status" innerRadius={58} outerRadius={88} paddingAngle={3}>
            {data.map((entry, index) => <Cell key={entry.status} fill={COLORS[index % COLORS.length]} />)}
          </Pie>
          <Tooltip formatter={(value, _name, item) => [value, item.payload.status]} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}