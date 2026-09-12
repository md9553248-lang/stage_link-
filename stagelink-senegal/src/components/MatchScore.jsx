import { useState } from "react";
import { ChevronDown, CheckCircle2, AlertTriangle } from "lucide-react";
import CompatibilityMeter from "./CompatibilityMeter";
import { MATCH_WEIGHTS, MATCH_DIMENSION_LABELS } from "../data/matchWeights";

export default function MatchScore({ score, breakdown, strengths = [], missing = [], defaultExpanded = false, size = "md" }) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  if (score == null) return null;

  return (
    <div>
      <div className="flex items-center gap-4">
        <CompatibilityMeter score={score} size={size === "lg" ? 100 : 72} strokeWidth={size === "lg" ? 8 : 6} />
        <div className="flex-1">
          <p className="font-display text-base font-semibold text-ink-900">
            🎯 {score}% compatible
          </p>
          {!defaultExpanded && (
            <button
              onClick={() => setExpanded((v) => !v)}
              className="mt-1 flex items-center gap-1 text-sm font-medium text-primary-700 hover:text-primary-900"
            >
              Pourquoi ce score ? <ChevronDown size={14} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
            </button>
          )}
        </div>
      </div>

      {expanded && breakdown && (
        <div className="mt-4 flex flex-col gap-3">
          {Object.entries(breakdown).map(([key, points]) => {
            const max = MATCH_WEIGHTS[key] || 1;
            const pct = Math.round((points / max) * 100);
            return (
              <div key={key}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink-700">{MATCH_DIMENSION_LABELS[key] || key}</span>
                  <span className="text-ink-500">{pct}%</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-mist">
                  <div
                    className="h-full rounded-full bg-primary-600 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {expanded && (strengths.length > 0 || missing.length > 0) && (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {strengths.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">Vos points forts</p>
              <ul className="mt-1.5 flex flex-col gap-1">
                {strengths.map((s) => (
                  <li key={s} className="flex items-center gap-1.5 text-sm text-ink-700">
                    <CheckCircle2 size={13} className="shrink-0 text-primary-600" /> {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {missing.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-accent-600">À améliorer</p>
              <ul className="mt-1.5 flex flex-col gap-1">
                {missing.map((m) => (
                  <li key={m} className="flex items-center gap-1.5 text-sm text-ink-700">
                    <AlertTriangle size={13} className="shrink-0 text-accent-600" /> {m}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
