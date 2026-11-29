export default function Loading() {
  return (
    <div className="mx-auto max-w-content px-4 py-8 sm:py-12" aria-busy="true" aria-label="Đang tải">
      <div className="h-10 w-64 animate-pulse rounded-btn bg-line" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-44 animate-pulse rounded-card border border-line bg-card" />
        ))}
      </div>
      <p className="mt-6 text-center text-caption text-muted">Đang tải…</p>
    </div>
  );
}
