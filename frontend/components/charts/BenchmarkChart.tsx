"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { BenchmarkReport } from "@/lib/types";

export function BenchmarkChart({ data }: { data: BenchmarkReport["compared_agents"] }) {
  return (
    <div className="panel h-80 rounded-lg p-4">
      <div className="mb-4">
        <div className="font-semibold text-white">Agent Reward Comparison</div>
        <div className="tiny-label">Higher is better</div>
      </div>
      <ResponsiveContainer width="100%" height="78%">
        <BarChart data={data}>
          <CartesianGrid stroke="#26313a" vertical={false} />
          <XAxis dataKey="name" stroke="#6f818b" tickLine={false} axisLine={false} interval={0} height={70} />
          <YAxis stroke="#6f818b" tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ background: "#10151a", border: "1px solid #26313a", borderRadius: 8 }}
            labelStyle={{ color: "#edf6f7" }}
          />
          <Bar dataKey="reward" radius={[6, 6, 0, 0]} fill="#54f2a4" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

