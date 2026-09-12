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

export function Spinner({ size = 20 }) {
  return (
    <div
      className="animate-spin rounded-full border-2 border-mist-200 border-t-primary-700"
      style={{ width: size, height: size }}
    />
  );
}
