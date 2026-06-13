import {
  Activity,
  BarChart3,
  Bot,
  Car,
  CircuitBoard,
  Database,
  LayoutDashboard,
  Moon,
  Network,
  ShieldCheck
} from "lucide-react";

export const navItems = [
  { href: "/command-center", label: "Command Center", icon: LayoutDashboard },
  { href: "/n1-guardian", label: "N-1 Guardian", icon: ShieldCheck },
  { href: "/gridfm-guardian", label: "GridFM Guardian", icon: Network },
  { href: "/ev-simulator", label: "EV Scenario Simulator", icon: Car },
  { href: "/night-shift", label: "Night Shift", icon: Moon },
  { href: "/data-import", label: "Data Import Center", icon: Database },
  { href: "/operator-copilot", label: "Operator Copilot", icon: Bot },
  { href: "/agent-benchmark-lab", label: "Agent Benchmark Lab", icon: BarChart3 },
  { href: "/architecture", label: "Architecture", icon: CircuitBoard }
];

export const statusColors: Record<string, string> = {
  stable: "text-green border-green/40 bg-green/10",
  corrected: "text-cyan border-cyan/40 bg-cyan/10",
  watch: "text-amber border-amber/40 bg-amber/10",
  warning: "text-amber border-amber/40 bg-amber/10",
  stressed: "text-red border-red/40 bg-red/10",
  critical: "text-red border-red/40 bg-red/10",
  elevated: "text-amber border-amber/40 bg-amber/10",
  high: "text-red border-red/40 bg-red/10",
  idle: "text-slate-300 border-white/20 bg-white/10",
  completed: "text-green border-green/40 bg-green/10",
  valid: "text-green border-green/40 bg-green/10",
  invalid: "text-red border-red/40 bg-red/10",
  ok: "text-green border-green/40 bg-green/10"
};

export const productPrinciples = [
  "Fast prediction where speed matters",
  "Physics validation where safety matters",
  "Human explanation where trust matters",
  "Operator approval where responsibility matters"
];

export const ActivityIcon = Activity;
