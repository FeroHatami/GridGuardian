"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { BenchmarkReport } from "@/lib/types";

export function BenchmarkChart({ data }: { data: BenchmarkReport["compared_agents"] }) {
  const labels: Record<string, string> = {
    "do-nothing agent": "None",
    "rule-based agent": "Rules",
    "safety-corrected agent": "Safety",
    "gridguardian agent": "GridGuardian",
    "benchmark baseline": "Baseline"
  };

  const chartData = data.map((agent) => ({
    ...agent,
    shortName: labels[agent.name.toLowerCase()] ?? agent.name
  }));

  return (
    <div className="panel h-[22rem] rounded-lg p-4">
      <div className="mb-4">
        <div className="font-semibold text-white">Agent Reward Comparison</div>
        <div className="tiny-label">Higher is better</div>
      </div>
      <ResponsiveContainer width="100%" height="78%">
        <BarChart data={chartData} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="#26313a" vertical={false} />
          <XAxis
            dataKey="shortName"
            stroke="#6f818b"
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            interval={0}
            height={34}
          />
          <YAxis stroke="#6f818b" tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ background: "#10151a", border: "1px solid #26313a", borderRadius: 8 }}
            formatter={(value) => [value, "Reward"]}
            labelFormatter={(label) => chartData.find((agent) => agent.shortName === label)?.name ?? label}
            labelStyle={{ color: "#edf6f7" }}
          />
          <Bar dataKey="reward" radius={[6, 6, 0, 0]} fill="#54f2a4" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
