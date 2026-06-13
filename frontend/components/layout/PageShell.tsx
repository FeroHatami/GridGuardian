import type { ReactNode } from "react";

import { activeCase } from "@/lib/activeCase";

export function PageShell({
  eyebrow,
  title,
  description,
  children
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 lg:px-6">
      <section className="mb-6">
        <div className="tiny-label mb-2">{eyebrow}</div>
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
          <div>
            <h1 className="text-3xl font-bold text-white md:text-4xl">{title}</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">{description}</p>
          </div>
        </div>
        <div className="mt-4 grid gap-3 rounded-lg border border-cyan/20 bg-cyan/10 p-3 text-sm md:grid-cols-[1fr_1fr_1fr_auto] md:items-center">
          <div>
            <div className="tiny-label">Active Case</div>
            <div className="font-semibold text-white">{activeCase.name}</div>
          </div>
          <div>
            <div className="tiny-label">Customer</div>
            <div className="text-slate-200">{activeCase.customer}</div>
          </div>
          <div>
            <div className="tiny-label">Location</div>
            <div className="text-slate-200">{activeCase.location}</div>
          </div>
          <div className="rounded-md border border-amber/30 bg-amber/10 px-3 py-2 text-xs font-semibold text-amber">
            {activeCase.status}
          </div>
          <div className="text-xs leading-5 text-slate-400 md:col-span-4">
            {activeCase.disclaimer}
          </div>
        </div>
      </section>
      {children}
    </main>
  );
}
