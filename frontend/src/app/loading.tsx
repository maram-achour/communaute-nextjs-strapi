export default function Loading() {
  return (
    <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)_290px]" aria-busy="true" aria-label="Chargement">
      <div className="hidden space-y-2 lg:block">{Array.from({ length: 8 }, (_, i) => <div key={i} className="h-8 animate-pulse rounded-[9px] bg-black/5" />)}</div>
      <div className="card overflow-hidden">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex gap-4 border-t border-line p-4 first:border-0">
            <div className="h-[58px] w-[62px] animate-pulse rounded-[9px] bg-black/5" />
            <div className="flex-1 space-y-2"><div className="h-4 w-1/4 animate-pulse rounded bg-black/5" /><div className="h-5 w-3/4 animate-pulse rounded bg-black/5" /><div className="h-4 w-full animate-pulse rounded bg-black/5" /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
