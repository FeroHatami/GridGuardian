"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Server, ShieldCheck } from "lucide-react";
import clsx from "clsx";

import { GridGuardianApi } from "@/lib/api";
import { navItems } from "@/lib/constants";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function TopBar() {
  const [health, setHealth] = useState<"ok" | "offline">("offline");
  const [timestamp, setTimestamp] = useState("");
  const pathname = usePathname();

  useEffect(() => {
    setTimestamp(new Date().toLocaleString());
    const timer = setInterval(() => setTimestamp(new Date().toLocaleString()), 30000);
    GridGuardianApi.health()
      .then(() => setHealth("ok"))
      .catch(() => setHealth("offline"));
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-surface/80 px-4 py-3 backdrop-blur-xl lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="tiny-label">GridGuardian Control Surface</div>
          <div className="mt-1 flex items-center gap-2 text-sm text-slate-300">
            <ShieldCheck size={16} className="text-green" />
            <span>Decision Support Mode</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-md border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300">
            <Server size={15} />
            Backend <StatusBadge status={health} label={health === "ok" ? "online" : "offline"} />
          </div>
          <div className="flex items-center gap-2 rounded-md border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300">
            <Clock size={15} />
            {timestamp || "Syncing"}
          </div>
        </div>
      </div>
      <nav className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:hidden">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "shrink-0 rounded-md border px-3 py-2 text-xs",
                active
                  ? "border-cyan/40 bg-cyan/10 text-white"
                  : "border-white/10 bg-white/5 text-slate-300"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
