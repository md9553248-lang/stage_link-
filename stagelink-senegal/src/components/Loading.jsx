export function JobCardSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-card border border-mist-200 bg-white p-5">
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 animate-pulse rounded-xl bg-mist" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-24 animate-pulse rounded bg-mist" />
          <div className="h-4 w-40 animate-pulse rounded bg-mist" />
        </div>
      </div>
      <div className="h-3 w-32 animate-pulse rounded bg-mist" />
      <div className="flex gap-2">
        <div className="h-6 w-20 animate-pulse rounded-full bg-mist" />
        <div className="h-6 w-16 animate-pulse rounded-full bg-mist" />
      </div>
    </div>
  );
}

// Blocs gris qui imitent la page pendant son chargement.
export function PageSkeleton() {
  return (
    <div className="w-full animate-pulse py-6" role="status" aria-label="Chargement">
      <div className="h-6 w-48 rounded bg-mist-200" />
      <div className="mt-3 h-4 w-72 max-w-full rounded bg-mist-200" />
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-card border border-mist-200 bg-white p-5">
            <div className="h-4 w-2/3 rounded bg-mist-200" />
            <div className="mt-4 h-3 w-full rounded bg-mist" />
            <div className="mt-2 h-3 w-4/5 rounded bg-mist" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Spinner({ size = 20 }) {
  return (
    <div
      className="animate-spin rounded-full border-2 border-mist-200 border-t-primary-700"
      style={{ width: size, height: size }}
    />
  );
}
