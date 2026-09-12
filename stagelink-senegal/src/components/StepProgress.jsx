import { Check } from "lucide-react";

export default function StepProgress({ steps, current }) {
  return (
    <div className="flex items-center">
      {steps.map((label, i) => {
        const step = i + 1;
        const done = step < current;
        const active = step === current;
        return (
          <div key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                  done
                    ? "bg-primary-700 text-white"
                    : active
                    ? "border-2 border-primary-700 text-primary-700"
                    : "border border-mist-200 text-ink-300"
                }`}
              >
                {done ? <Check size={14} /> : step}
              </div>
              <span className={`hidden text-xs font-medium sm:block ${active || done ? "text-ink-900" : "text-ink-300"}`}>
                {label}
              </span>
            </div>
            {step !== steps.length && (
              <div className={`mx-2 h-px flex-1 ${done ? "bg-primary-700" : "bg-mist-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
