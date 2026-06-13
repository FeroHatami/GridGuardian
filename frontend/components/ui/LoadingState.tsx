export function LoadingState({ label = "Loading GridGuardian data" }: { label?: string }) {
  return (
    <div className="panel rounded-lg p-6 text-sm text-slate-300">
      <div className="mb-3 h-1.5 w-32 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-16 animate-pulse rounded-full bg-cyan" />
      </div>
      {label}
    </div>
  );
}

