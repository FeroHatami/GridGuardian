"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function LoadingComparisonChart({ before, after }: { before: number; after: number }) {
  const data = [
    { name: "Before", loading: before },
    { name: "After", loading: after },
    { name: "Safe Limit", loading: 1.0 }
  ];

  return (
    <div className="panel h-72 rounded-lg p-4">
      <div className="mb-4">
        <div className="font-semibold text-white">Corrective Action Result</div>
        <div className="tiny-label">Line loading ratio</div>
      </div>
      <ResponsiveContainer width="100%" height="78%">
        <BarChart data={data}>
          <XAxis dataKey="name" stroke="#6f818b" tickLine={false} axisLine={false} />
          <YAxis stroke="#6f818b" tickLine={false} axisLine={false} domain={[0, 1.9]} />
          <Tooltip
            contentStyle={{ background: "#10151a", border: "1px solid #26313a", borderRadius: 8 }}
            labelStyle={{ color: "#edf6f7" }}
          />
          <Bar dataKey="loading" radius={[6, 6, 0, 0]} fill="#20d3ee" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

