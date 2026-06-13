export function GridMap() {
  return (
    <div className="panel rounded-lg p-4">
      <div className="mb-4">
        <div className="font-semibold text-white">Operating Regions</div>
        <div className="tiny-label">Agent control zones</div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          ["North Intertie", "watch", "Balancing import transfer"],
          ["Tucherpark Corridor", "stressed", "line_17 contingency path"],
          ["East Ring", "stable", "Renewable transfer reserve"],
          ["Munich South EV Corridor", "corrected", "Smart charging and storage support active"]
        ].map(([name, status, detail]) => (
          <div key={name} className="rounded-md border border-white/10 bg-white/[0.03] p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="font-semibold text-white">{name}</div>
              <span className="tiny-label">{status}</span>
            </div>
            <p className="mt-2 text-sm text-slate-400">{detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
