import type { ReactNode } from "react";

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
      </section>
      {children}
    </main>
  );
}

