import type { LineStatus } from "@/lib/types";
import { loading } from "@/lib/format";

type Bus = {
  id: string;
  label: string;
  x: number;
  y: number;
  role: string;
};

type Circuit = {
  id: string;
  from: string;
  to: string;
  d: string;
  labelX: number;
  labelY: number;
};

const buses: Bus[] = [
  { id: "North Intertie", label: "North Intertie", x: 170, y: 95, role: "Import / wind corridor" },
  { id: "Tucherpark Corridor", label: "Tucherpark", x: 320, y: 235, role: "AI Factory corridor" },
  { id: "East Ring", label: "East Ring", x: 650, y: 110, role: "Meshed urban ring" },
  { id: "Munich South", label: "Munich South", x: 690, y: 300, role: "EV charging corridor" },
  { id: "AI Factory Connection", label: "AI Factory", x: 470, y: 305, role: "42 MW baseload" },
  { id: "EV Charging Corridor", label: "EV Rollout", x: 170, y: 310, role: "10,000 chargers" }
];

const circuits: Circuit[] = [
  { id: "line_17", from: "Tucherpark Corridor", to: "North Intertie", d: "M 320 235 C 275 190 225 145 170 95", labelX: 232, labelY: 168 },
  { id: "line_10", from: "Tucherpark Corridor", to: "Munich South", d: "M 320 235 C 445 265 570 292 690 300", labelX: 500, labelY: 284 },
  { id: "line_9", from: "East Ring", to: "Tucherpark Corridor", d: "M 650 110 C 565 145 455 190 320 235", labelX: 500, labelY: 174 },
  { id: "transformer_T3", from: "Tucherpark Corridor", to: "AI Factory Connection", d: "M 320 235 C 365 270 420 292 470 305", labelX: 400, labelY: 270 },
  { id: "feeder_S4", from: "Munich South", to: "EV Charging Corridor", d: "M 690 300 C 520 360 330 355 170 310", labelX: 430, labelY: 352 }
];

const supportTies = [
  { d: "M 470 305 C 425 285 370 260 320 235", label: "AI load flexibility", x: 405, y: 292 },
  { d: "M 170 310 C 215 290 270 260 320 235", label: "smart EV shift", x: 236, y: 292 }
];

function toneFor(status: string) {
  if (status === "critical") return { stroke: "#ff5b6b", fill: "#ff5b6b", glow: "drop-shadow(0 0 8px rgba(255,91,107,0.55))" };
  if (status === "watch" || status === "warning") return { stroke: "#f6b84b", fill: "#f6b84b", glow: "drop-shadow(0 0 7px rgba(246,184,75,0.42))" };
  return { stroke: "#54f2a4", fill: "#54f2a4", glow: "drop-shadow(0 0 7px rgba(84,242,164,0.35))" };
}

function busTone(busId: string, lines: LineStatus[]) {
  const linked = lines.filter((line) => line.from === busId || line.to === busId);
  if (linked.some((line) => line.status === "critical")) return "#ff5b6b";
  if (linked.some((line) => line.status === "watch" || line.status === "warning")) return "#f6b84b";
  return "#54f2a4";
}

export function NetworkGraph({ lines }: { lines: LineStatus[] }) {
  const byId = new Map(lines.map((line) => [line.id, line]));

  return (
    <div className="panel self-start overflow-hidden rounded-lg p-4">
      <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <div>
          <div className="font-semibold text-white">Grid Network View</div>
          <div className="tiny-label">Single-line topology with live corridor loading</div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-[0.68rem] uppercase text-slate-400">
          <div className="flex items-center gap-1.5"><span className="h-2 w-5 rounded-full bg-red" /> Critical</div>
          <div className="flex items-center gap-1.5"><span className="h-2 w-5 rounded-full bg-amber" /> Watch</div>
          <div className="flex items-center gap-1.5"><span className="h-2 w-5 rounded-full bg-green" /> Stable</div>
        </div>
      </div>

      <div className="rounded-lg border border-white/10 bg-black/18 p-3">
        <svg className="h-[30rem] w-full" viewBox="0 0 900 420" role="img" aria-label="GridGuardian single-line grid topology">
          <defs>
            <marker id="flow-arrow" markerHeight="7" markerWidth="7" orient="auto" refX="6" refY="3.5">
              <path d="M 0 0 L 7 3.5 L 0 7 z" fill="#9fb3bd" opacity="0.85" />
            </marker>
            <linearGradient id="corridor-glow" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#ff5b6b" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#f6b84b" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          <rect x="34" y="32" width="832" height="344" rx="16" fill="rgba(255,255,255,0.018)" stroke="rgba(255,255,255,0.08)" />
          <path d="M 120 65 L 710 65 L 760 330 L 140 330 Z" fill="none" stroke="rgba(32,211,238,0.08)" strokeDasharray="5 9" />
          <text x="54" y="56" fill="#9fb3bd" fontSize="12" fontWeight="700">TRANSMISSION AREA</text>
          <text x="54" y="357" fill="#9fb3bd" fontSize="12">Tucherpark / Munich South corridor is overloaded under the line_17 contingency screen.</text>

          {supportTies.map((tie) => (
            <g key={tie.label}>
              <path d={tie.d} fill="none" stroke="rgba(84,242,164,0.45)" strokeDasharray="6 7" strokeWidth="2.5" />
              <text x={tie.x} y={tie.y} fill="#9fb3bd" fontSize="11" textAnchor="middle">{tie.label}</text>
            </g>
          ))}

          {circuits.map((circuit) => {
            const line = byId.get(circuit.id);
            const tone = toneFor(line?.status ?? "stable");
            const strokeWidth = line ? Math.max(3, Math.min(8, line.loading * 3.2)) : 3;
            return (
              <g key={circuit.id}>
                <path d={circuit.d} fill="none" stroke={tone.stroke} strokeLinecap="round" strokeWidth={strokeWidth + 8} opacity="0.12" />
                <path
                  d={circuit.d}
                  fill="none"
                  markerEnd="url(#flow-arrow)"
                  stroke={tone.stroke}
                  strokeLinecap="round"
                  strokeWidth={strokeWidth}
                  style={{ filter: tone.glow }}
                />
                <g transform={`translate(${circuit.labelX} ${circuit.labelY})`}>
                  <rect x="-44" y="-17" width="88" height="34" rx="8" fill="#080c10" stroke="rgba(255,255,255,0.12)" />
                  <text y="-2" textAnchor="middle" fill="#edf6f7" fontSize="12" fontWeight="700">{circuit.id}</text>
                  <text y="12" textAnchor="middle" fill={tone.fill} fontSize="11">{line ? loading(line.loading) : "n/a"}</text>
                </g>
              </g>
            );
          })}

          {buses.map((bus) => {
            const color = busTone(bus.id, lines);
            return (
              <g key={bus.id} transform={`translate(${bus.x} ${bus.y})`}>
                <circle r="22" fill="#080c10" stroke={color} strokeWidth="3" style={{ filter: `drop-shadow(0 0 9px ${color}66)` }} />
                <line x1="-12" x2="12" y1="-7" y2="-7" stroke={color} strokeWidth="3" strokeLinecap="round" />
                <line x1="-12" x2="12" y1="0" y2="0" stroke={color} strokeWidth="3" strokeLinecap="round" />
                <line x1="-12" x2="12" y1="7" y2="7" stroke={color} strokeWidth="3" strokeLinecap="round" />
                <rect x="-58" y="28" width="116" height="46" rx="9" fill="#080c10" stroke="rgba(255,255,255,0.12)" />
                <text y="46" textAnchor="middle" fill="#edf6f7" fontSize="13" fontWeight="700">{bus.label}</text>
                <text y="62" textAnchor="middle" fill="#9fb3bd" fontSize="10">{bus.role}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
