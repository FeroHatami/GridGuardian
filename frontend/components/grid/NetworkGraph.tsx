export function NetworkGraph() {
  const nodes = [
    { name: "North", left: "18%", top: "25%", color: "bg-amber" },
    { name: "West", left: "30%", top: "58%", color: "bg-red" },
    { name: "East", left: "63%", top: "28%", color: "bg-green" },
    { name: "South", left: "72%", top: "64%", color: "bg-cyan" },
    { name: "Storage", left: "48%", top: "46%", color: "bg-green" }
  ];

  return (
    <div className="panel relative min-h-[360px] overflow-hidden rounded-lg p-4">
      <div className="mb-3">
        <div className="font-semibold text-white">Grid Network View</div>
        <div className="tiny-label">Western corridor overload is highlighted</div>
      </div>
      <div className="absolute inset-x-8 bottom-8 top-20 rounded-lg border border-white/10 bg-black/18">
        <div className="absolute left-[18%] top-[25%] h-px w-[33%] origin-left rotate-[8deg] bg-amber/70" />
        <div className="absolute left-[30%] top-[58%] h-px w-[34%] origin-left -rotate-[32deg] bg-red" />
        <div className="absolute left-[48%] top-[46%] h-px w-[24%] origin-left rotate-[26deg] bg-cyan/70" />
        <div className="absolute left-[18%] top-[25%] h-px w-[28%] origin-left rotate-[44deg] bg-white/25" />
        <div className="absolute left-[63%] top-[28%] h-px w-[20%] origin-left rotate-[54deg] bg-white/25" />
        {nodes.map((node) => (
          <div
            key={node.name}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-center"
            style={{ left: node.left, top: node.top }}
          >
            <div className={`mx-auto h-4 w-4 rounded-full ${node.color} shadow-glow`} />
            <div className="mt-2 rounded-md border border-white/10 bg-black/60 px-2 py-1 text-xs text-slate-200">
              {node.name}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

