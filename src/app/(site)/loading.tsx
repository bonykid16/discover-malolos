export default function Loading() {
  return (
    <div role="status" aria-label="Loading page" className="animate-pulse">
      <div className="h-64 bg-sand/70 sm:h-80" />
      <div className="container-page grid gap-6 py-14 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="overflow-hidden rounded-2xl bg-white shadow-card">
            <div className="aspect-[3/2] bg-sand" />
            <div className="space-y-3 p-6">
              <div className="h-3 w-24 rounded bg-sand" />
              <div className="h-5 w-3/4 rounded bg-sand" />
              <div className="h-3 w-full rounded bg-sand/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
