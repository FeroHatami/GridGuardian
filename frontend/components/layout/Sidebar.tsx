"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import clsx from "clsx";

import { navItems } from "@/lib/constants";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden min-h-screen w-72 border-r border-white/10 bg-black/28 p-4 lg:block">
      <div className="mb-8 flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3">
        <div className="grid h-10 w-10 place-items-center rounded-md border border-green/40 bg-green/10 text-green">
          <ShieldCheck size={22} />
        </div>
        <div>
          <div className="text-lg font-bold text-white">GridGuardian</div>
          <div className="tiny-label">AI Grid Control Room</div>
        </div>
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => {
          const active = pathname === item.href || (pathname === "/" && item.href === "/command-center");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 rounded-md border px-3 py-3 text-sm transition",
                active
                  ? "border-cyan/40 bg-cyan/10 text-white shadow-glow"
                  : "border-transparent text-slate-400 hover:border-white/10 hover:bg-white/5 hover:text-slate-100"
              )}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 rounded-lg border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">
        <div className="mb-2 text-sm font-semibold text-white">Decision Support Mode</div>
        <p className="leading-6">
          GridGuardian detects, simulates, validates, recommends, and explains. The operator remains in control.
        </p>
      </div>
    </aside>
  );
}

