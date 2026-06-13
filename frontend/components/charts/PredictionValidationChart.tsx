"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function PredictionValidationChart({
  predicted,
  validated
}: {
  predicted: number;
  validated: number;
}) {
  const data = [
    { name: "Foundation Prediction", loading: predicted },
    { name: "Solver Validation", loading: validated }
  ];

  return (
    <div className="panel h-72 rounded-lg p-4">
      <div className="mb-4">
        <div className="font-semibold text-white">Prediction vs Validation</div>
        <div className="tiny-label">Fast screen checked by solver</div>
      </div>
      <ResponsiveContainer width="100%" height="78%">
        <BarChart data={data}>
          <XAxis dataKey="name" stroke="#6f818b" tickLine={false} axisLine={false} />
          <YAxis stroke="#6f818b" tickLine={false} axisLine={false} domain={[0, 1.6]} />
          <Tooltip
            contentStyle={{ background: "#10151a", border: "1px solid #26313a", borderRadius: 8 }}
            labelStyle={{ color: "#edf6f7" }}
          />
          <Bar dataKey="loading" radius={[6, 6, 0, 0]} fill="#f6b84b" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

